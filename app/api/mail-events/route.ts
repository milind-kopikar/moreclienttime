import { Resend } from "resend";
import { database } from "@/lib/db";
import { contactMode } from "@/lib/config";

export async function POST(req: Request) {
  if (contactMode() !== "live") return new Response(null, { status: 404 });
  const client = new Resend(process.env.RESEND_API_KEY);
  let event;
  try {
    const get = (name: string) => req.headers.get("svix-" + name) || "";
    event = client.webhooks.verify({
      payload: await req.text(),
      headers: {
        id: get("id"),
        timestamp: get("timestamp"),
        signature: get("signature"),
      },
      webhookSecret: process.env.RESEND_WEBHOOK_SECRET!,
    });
  } catch {
    return new Response(null, { status: 400 });
  }
  if (event.type === "email.bounced" || event.type === "email.failed") {
    try {
      const db = await database();
      const result = await db.rows(
        "UPDATE namo_callbacks SET status=$1 WHERE provider_id=$2 RETURNING id",
        [
          event.type === "email.bounced" ? "bounced" : "failed",
          event.data.email_id,
        ],
      );
      if (!result.length) return new Response(null, { status: 503 });
      console.error("Callback delivery failed. Review outbox.");
    } catch {
      return new Response(null, { status: 503 });
    }
  }
  return new Response(null, { status: 204 });
}
