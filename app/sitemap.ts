import { site } from "@/lib/site";
import { guides } from "@/lib/guides";
export default function sitemap() {
  return [
    "/",
    "/blog",
    "/privacy",
    ...guides().map((g) => "/blog/" + g.slug),
  ].map((path) => ({ url: new URL(path, site.url).href }));
}
