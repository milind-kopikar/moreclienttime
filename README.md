# More Client Time

A Next.js website for Milind Kopikar’s law firm consulting practice. The working name, portrait, mark and public profile live in [lib/site.ts](lib/site.ts). The five service examples live in [components/services.tsx](components/services.tsx). The assessment logic lives in [lib/assessment.ts](lib/assessment.ts). The public site uses an open book and clock mark and optimized WebP copies of Milind’s portrait. The registered domain is moreclienttime.com. Configure SITE_URL once the domain is connected.

## Local review

Use Node 22.13 or newer. From this folder in PowerShell run `npm.cmd ci` for a fresh checkout and `npm.cmd run dev` to start the [local website](http://127.0.0.1:3000). The development server listens only on the local machine.

- Try the [assessment](http://127.0.0.1:3000/#assessment). Answer Sometimes to the last question to see the attorney-review recommendation. Change it to Yes and compare the result. Each choice stays highlighted for 650 milliseconds before advancing. The score describes self-reported consistency across five routines. The calculator selects illustrative minutes and monthly volume for the priority routine, halving volume for Sometimes. Each priority explains how it can interrupt client work and what the firm can change. All calculator assumptions are editable. Printing includes the score, action and scenario and omits the form.
- Use synthetic callback details such as `test@example.org` and `+1 202 555 0121`. Capture mode creates a test outbox entry in the local PGlite database in `.local/callbacks`. No notification leaves the site.
- If using PostgreSQL through pgAdmin, point `LOCAL_DATABASE_URL` in `.env.local` to a dedicated test database, then run `npm.cmd run db:init` and restart the server. The local PostgreSQL service was detected on port 5433. Embedded mode needs no credentials or migrations.
- Published guides are trusted local MDX files under `content/blog`. Use the existing frontmatter and set `draft: true` to hide a draft. Use only public, approved downloads in `public/tools`.
- The homepage and guides use locally served WebP artwork. The current hero is consultation-v2. The original image prompts and generated source images are in `output/imagegen` on this machine. No model credentials are required by the website.

## Verification

Run `npm.cmd run check`, `npm.cmd test` and `npm.cmd run build`. The test suite uses an isolated in-memory database, including a deliberately failed notification. The warning about one notification needing review is expected in that test. Browser tests use the development server in capture mode with Python Playwright and an installed Chrome. Run `python -X utf8 tests/browser.py`. They submit synthetic data and create screenshots and a printed plan in `tmp`.

## Vercel preview

Use a Vercel account authorized on this machine or a linked project in the selected Vercel team. Keep the sample-only preview separate from production. Vercel previews use capture mode and have temporary in-memory storage by default. For persistent testing, set `PREVIEW_DATABASE_URL` to the Postgres connection string of an isolated Neon branch in both the private local environment for initialization and Vercel Preview. Run `npm.cmd run db:init -- --preview` once, with permission to create the tables in that branch.

Configure the preview URL as `SITE_URL` if testing canonical and social links. Use synthetic contact details. Do not copy unrelated development credentials to Vercel. The private directories and keys are excluded by `.gitignore` and `.vercelignore`.

## Before public release

1. Confirm the name, domain, image permissions, founder copy and privacy text. The draft privacy policy assumes 90 days for callback records and email copies. Confirm that interval and set the matching mailbox retention policy. Confirm a public privacy contact method. The public privacy contact is the company mailbox.
2. Set `SITE_URL` to the public HTTPS origin. Use a separate production Neon database. Initialize the tables with `npm.cmd run db:init -- --live` using a private `DATABASE_URL` with table creation privileges. Give the runtime account only the permissions needed for these tables.
3. Configure Vercel Production using the names in [.env.example](.env.example). Provision and verify `contact@moreclienttime.com` before publishing the company link. Set `CONTACT_TO_EMAIL` to that company inbox and `CONTACT_FROM_EMAIL` to a verified sender. Add `RESEND_API_KEY`, `RESEND_WEBHOOK_SECRET`, `DATABASE_URL` and a random `CRON_SECRET` in the private environment settings. Keep the secrets out of chat and source control.
4. Register the HTTPS endpoint `/api/mail-events` for Resend bounce and failure events. The handler checks [Resend webhook signatures](https://resend.com/docs/webhooks/verify-webhooks-requests). Configure operational alerts for delivery errors.
5. The project schedules `/api/cron` every 15 minutes. Confirm the selected plan supports that frequency, or use an equivalent authenticated scheduler and remove the Vercel schedule. See [Vercel cron configuration](https://vercel.com/docs/cron-jobs/manage-cron-jobs). The route also removes callback records older than 90 days. Use a dedicated test database and clear sample data after review.
6. Enable `CONTACT_MODE=live` only for the configured production build. Rebuild after setting the URL or changing delivery mode. Check a controlled submission through the saved row, notification, Reply-To address and mailbox receipt before inviting public traffic. The callback form stays unavailable on Vercel Production if required delivery settings are missing.

## Operator checks

Each accepted request is one row in `namo_callbacks`. A captured row represents a mock notification. Live rows start pending and are claimed after the response. Accepted emails are marked sent. A bounce or repeated failure needs operator review. Check the provider event history before manually resending. The retry window is limited to 23 hours to stay within [Resend’s 24-hour deduplication window](https://resend.com/docs/dashboard/emails/idempotency-keys).

These queries show counts without displaying personal details.

```sql
SELECT status, count(*) FROM namo_callbacks GROUP BY status;
SELECT day, event, total FROM namo_counts ORDER BY day DESC, event;
```

Assessment telemetry counts only starts and completions. Callback totals are grouped by form placement. The browser keeps selections and recommendations in memory.
