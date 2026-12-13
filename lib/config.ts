export function contactMode(env: NodeJS.ProcessEnv = process.env) {
  if (env.VERCEL_ENV === "preview") return "capture";
  if (env.VERCEL_ENV !== "production" && env.CONTACT_MODE !== "live")
    return "capture";
  const valid =
    env.CONTACT_MODE === "live" &&
    [
      "DATABASE_URL",
      "CONTACT_TO_EMAIL",
      "CONTACT_FROM_EMAIL",
      "RESEND_API_KEY",
      "RESEND_WEBHOOK_SECRET",
      "CRON_SECRET",
    ].every((key) => env[key]?.trim());
  return valid ? "live" : "unavailable";
}
