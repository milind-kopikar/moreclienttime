import { database } from "@/lib/db";
import { jsonBody } from "@/lib/input";
import { allowed } from "@/lib/outbox";

export async function POST(req: Request) {
  const value = await jsonBody(req);
  if (
    !value ||
    typeof value !== "object" ||
    Object.keys(value).length !== 1 ||
    !("kind" in value) ||
    (value.kind !== "start" && value.kind !== "finish")
  )
    return new Response(null, { status: 400 });
  try {
    const db = await database();
    if (!(await allowed(db, req, "assessment")))
      return new Response(null, { status: 429 });
    await db.rows(
      "INSERT INTO namo_counts(event) VALUES ($1) ON CONFLICT(day,event) DO UPDATE SET total=namo_counts.total+1",
      [value.kind],
    );
    return new Response(null, { status: 204 });
  } catch {
    return new Response(null, { status: 503 });
  }
}
