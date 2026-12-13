import { guides, seo } from "@/lib/guides";
import { GuideList } from "@/components/guides";
import { Call } from "@/components/contact";
export const metadata = seo(
  "Field guides",
  "Practical exercises and worksheets to help estate planning firms improve their workflows and train their teams.",
  "/blog",
);
export default function Library() {
  return (
    <div className="wrap section library">
      <p className="eyebrow">Tools for law firms</p>
      <h1>Field guides</h1>
      <p>
        Bring one question and a practical exercise to your next team meeting.
      </p>
      <GuideList items={guides()} />
      <div className="article-cta">
        <Call source="guide" />
      </div>
    </div>
  );
}
