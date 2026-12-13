import { after } from "next/server";
import { contactMode } from "@/lib/config";
import { parseRequest } from "@/lib/contact";
import { database } from "@/lib/db";
import { jsonBody } from "@/lib/input";
import { allowed, save, deliver } from "@/lib/outbox";

export const runtime = "nodejs";
const fail = (status: number) => Response.json({ saved: false }, { status });
export async function POST(req: Request) {
  const mode = contactMode();
  if (mode === "unavailable") return fail(503);
  const item = parseRequest(await jsonBody(req));
  if (!item) return fail(400);
  try {
    const db = await database();
    if (!(await allowed(db, req, "contact"))) return fail(429);
    const result = await save(db, item, mode === "capture");
    if (result === "conflict") return fail(409);
    if (mode === "live" && result === "created") {
      after(async () => {
        try {
          await deliver(db, item.id);
        } catch {
          console.error("Callback notification pending retry");
        }
      });
    }
    return Response.json(
      { saved: true },
      { status: result === "created" ? 201 : 200 },
    );
  } catch {
    console.error("Callback storage unavailable");
    return fail(503);
  }
}
