import type { RequestData } from "./contact";
import type { Database } from "./db";
import { site } from "./site";
import { createHmac } from "node:crypto";

export type Row = RequestData & { created_at: Date; attempts: number };
export type Sender = (row: Row) => Promise<string>;

export async function allowed(
  db: Database,
  req: Request,
  action: "contact" | "assessment",
) {
  const address =
    req.headers.get("x-vercel-forwarded-for")?.split(",")[0] ||
    req.headers.get("x-real-ip") ||
    "local";
  const window = Math.floor(Date.now() / 600000);
  const token = createHmac("sha256", process.env.CRON_SECRET || "local-test")
    .update([window, action, address].join("/"))
    .digest("hex");
  await db.rows("DELETE FROM namo_limits WHERE expires <= now()");
  const [count] = await db.rows<{ hits: number }>(
    `INSERT INTO namo_limits (bucket,hits,expires) VALUES ($1,1,now()+interval '10 minutes')
    ON CONFLICT (bucket) DO UPDATE SET hits=namo_limits.hits+1 RETURNING hits`,
    [token],
  );
  return count.hits <= (action === "contact" ? 10 : 60);
}

// A callback row is also the durable outbox entry. Only new rows increment the counter.
export async function save(db: Database, item: RequestData, local: boolean) {
  const values = [
    item.id,
    item.email,
    item.phone,
    item.placement,
    local ? "captured" : "pending",
  ];
  const saved = await db.rows(
    `WITH inserted AS (
    INSERT INTO namo_callbacks(id,email,phone,placement,status)
    VALUES($1,$2,$3,$4,$5) ON CONFLICT(id) DO NOTHING RETURNING placement
  ) INSERT INTO namo_counts(event) SELECT 'request-'||placement FROM inserted
    ON CONFLICT(day,event) DO UPDATE SET total=namo_counts.total+1 RETURNING event`,
    values,
  );
  if (saved.length) return "created";
  const existing = await db.rows(
    "SELECT 1 FROM namo_callbacks WHERE id=$1 AND email=$2 AND phone=$3 AND placement=$4",
    values.slice(0, 4),
  );
  return existing.length ? "duplicate" : "conflict";
}
export function message(row: Row) {
  return {
    subject: "New callback request — " + site.name,
    replyTo: row.email,
    text: [
      "Email: " + row.email,
      "Phone: " + row.phone,
      "Placement: " + row.placement,
      "Submitted (UTC): " + new Date(row.created_at).toISOString(),
      "Request ID: " + row.id,
    ].join("\n"),
  };
}
export const send: Sender = async (row) => {
  const { Resend } = await import("resend");
  const client = new Resend(process.env.RESEND_API_KEY);
  const { data, error } = await client.emails.send(
    {
      from: process.env.CONTACT_FROM_EMAIL!,
      to: process.env.CONTACT_TO_EMAIL!,
      ...message(row),
    },
    { idempotencyKey: "callback/" + row.id },
  );
  if (error || !data?.id) throw Error("Notification unsuccessful");
  return data.id;
};

// A short lease permits recovery after a worker interruption. Stay inside the provider's 24h deduplication period.
export async function deliver(db: Database, id: string, notify: Sender = send) {
  const [row] = await db.rows<Row>(
    `UPDATE namo_callbacks SET status='sending',attempts=attempts+1,next_attempt=now()+interval '5 minutes'
    WHERE id=$1 AND status IN ('pending','sending') AND next_attempt<=now()
    AND created_at > now()-interval '23 hours' AND attempts<5 RETURNING *`,
    [id],
  );
  if (!row) return;
  let providerId;
  try {
    providerId = await notify(row);
  } catch {
    await db.rows(
      `UPDATE namo_callbacks SET status=CASE WHEN attempts>=5 THEN 'failed' ELSE 'pending' END,
      next_attempt=now()+interval '5 minutes'*attempts WHERE id=$1 AND status='sending'`,
      [row.id],
    );
    return;
  }
  await db.rows(
    "UPDATE namo_callbacks SET status='sent',provider_id=$2 WHERE id=$1",
    [row.id, providerId],
  );
}
export async function retry(db: Database) {
  await db.rows(
    "DELETE FROM namo_callbacks WHERE created_at < now()-interval '90 days'",
  );
  await db.rows("DELETE FROM namo_limits WHERE expires <= now()");
  await db.rows(`UPDATE namo_callbacks SET status='failed' WHERE status IN ('pending','sending')
    AND next_attempt<=now() AND (attempts>=5 OR created_at<=now()-interval '23 hours')`);
  const items = await db.rows<{ id: string }>(
    "SELECT id FROM namo_callbacks WHERE status IN ('pending','sending') AND next_attempt<=now() ORDER BY next_attempt LIMIT 10",
  );
  for (const item of items) await deliver(db, item.id);
  const [report] = await db.rows<{ count: number }>(
    "SELECT count(*)::int AS count FROM namo_callbacks WHERE status IN ('failed','bounced')",
  );
  if (report.count)
    console.error("Callback notifications need review:", report.count);
  return { processed: items.length, attention: report.count };
}
