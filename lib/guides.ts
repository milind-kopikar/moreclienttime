import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";
import { site } from "./site";
const dir = join(process.cwd(), "content", "blog");
export type Guide = {
  slug: string;
  title: string;
  date: string;
  revised?: string;
  category: string;
  excerpt: string;
  image: string;
  tool: string;
  download: string;
  minutes: number;
  body: string;
};
export function guides(): Guide[] {
  return readdirSync(dir)
    .filter((file) => file.endsWith(".mdx"))
    .flatMap((file) => {
      const { data, content } = matter(readFileSync(join(dir, file), "utf8"));
      if (data.draft || new Date(data.date).getTime() > Date.now()) return [];
      return [
        {
          ...data,
          date: new Date(data.date).toISOString().slice(0, 10),
          slug: file.slice(0, -4),
          body: content,
        } as Guide,
      ];
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}
export function seo(
  title: string,
  description: string,
  path: string,
  image = site.socialImage,
) {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      images: [image],
      siteName: site.name,
    },
  };
}
