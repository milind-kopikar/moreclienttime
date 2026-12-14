import { evaluate } from "@mdx-js/mdx";
import * as runtime from "react/jsx-runtime";
import { ArrowLeft, Download } from "lucide-react";
import { notFound } from "next/navigation";
import { guides, seo } from "@/lib/guides";
import { site } from "@/lib/site";
import { Call } from "@/components/contact";
type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return guides().map(({ slug }) => ({ slug }));
}
export const dynamicParams = false;
async function find({ params }: Props) {
  const { slug } = await params;
  return guides().find((g) => g.slug === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const g = await find(props);
  return seo(
    g.title,
    g.excerpt,
    "/blog/" + g.slug,
    "/images/" + g.image + ".webp",
  );
}
const date = (d: string) =>
  new Date(d).toLocaleDateString("en-US", {
    timeZone: "UTC",
    dateStyle: "long",
  });
export default async function Article(props: Props) {
  const g = await find(props);
  const { default: Body } = await evaluate(g.body, { ...runtime });
  return (
    <article className="reading section">
      <a className="line-link" href="/blog">
        <ArrowLeft size={17} /> All guides
      </a>
      <p className="eyebrow">{g.category}</p>
      <h1>{g.title}</h1>
      <p className="byline">
        {site.founder} · {date(g.date)}
        {g.revised ? " · Updated " + date(g.revised) : ""} · {g.minutes} min
        read
      </p>
      <Body />
      <a className="btn" download href={"/tools/" + g.download}>
        <Download size={18} />
        {g.tool}
      </a>
      <div className="article-cta">
        <h2>Walk through this with our team</h2>
        <p>
          Bring one sticking point. We’ll talk about what your team can try
          next.
        </p>
        <Call source="guide" />
        <a href="/#services">Explore services</a>
      </div>
    </article>
  );
}
