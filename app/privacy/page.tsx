import { seo } from "@/lib/guides";
import { site } from "@/lib/site";
export const metadata = seo(
  "Privacy",
  "How the assessment and callback form handle information.",
  "/privacy",
);
export default function Privacy() {
  return (
    <article className="reading section">
      <p className="eyebrow">{site.name}</p>
      <h1>Privacy</h1>
      <h2>Assessment</h2>
      <p>
        Your answers, calculator inputs and recommendation stay in your
        browser’s memory. Starting over or reloading clears them. We count
        starts and completions by day, without saving your selections, your
        result or a visitor identifier.
      </p>
      <h2>Requesting a call</h2>
      <p>
        When you submit the form, we use your email address and phone number to
        follow up about your request. Please don’t include client or matter
        information. We don’t sign you up for marketing, send automated texts or
        provide your details to an AI model.
      </p>
      <p>
        We record the time, form location, a random request number and email
        delivery status to track requests and avoid duplicates. We temporarily
        use a network identifier to limit spam. Hosting providers may process
        technical request data to operate the site.
      </p>
      <h2>Storage and access</h2>
      <p>
        In live operation, Vercel hosts the site, Neon stores callbacks and
        Resend sends the request to Milind’s business inbox. Only authorized
        personnel and service providers supporting these functions should have
        access. In test mode, sample requests remain in a test database and no
        email is sent.
      </p>
      <p>
        Our retention period for callback records and inbox copies is 90 days
        from the request. If you become a client, we agree separately on how to
        manage engagement records.
      </p>
      <h2>Questions or deletion requests</h2>
      <p>
        Reply to Milind’s follow-up email or{" "}
        <a href={site.profile}>contact Milind Kopikar on LinkedIn</a> to ask for
        access, correction or deletion. We’ll confirm your identity before
        changing records. Please leave out all client details.
      </p>
    </article>
  );
}
