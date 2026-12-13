import { contactMode } from "@/lib/config";
import { database } from "@/lib/db";
import { retry } from "@/lib/outbox";

export async function GET(req: Request) {
  if (
    contactMode() !== "live" ||
    req.headers.get("authorization") !== "Bearer " + process.env.CRON_SECRET
  )
    return new Response(null, { status: 401 });
  try {
    return Response.json(await retry(await database()));
  } catch {
    return new Response(null, { status: 503 });
  }
}
