import { loadEnvConfig } from "@next/env";
import { postgres } from "../lib/db";
loadEnvConfig(process.cwd(), true);
async function init() {
  const live = process.argv.includes("--live");
  const url = live
    ? process.env.DATABASE_URL
    : process.argv.includes("--preview")
      ? process.env.PREVIEW_DATABASE_URL
      : process.env.LOCAL_DATABASE_URL;
  if (!url) throw Error("No database configured.");
  const db = postgres(url);
  try {
    await db.init();
    console.log("Callback tables ready.");
  } finally {
    await db.close();
  }
}
init().catch(() => {
  console.error(
    "Could not initialize the configured PostgreSQL database. Check the connection and table privileges.",
  );
  process.exitCode = 1;
});
