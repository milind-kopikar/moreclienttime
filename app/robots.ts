import { site } from "@/lib/site";
export default function robots() {
  const live = site.indexable;
  return {
    rules: { userAgent: "*", disallow: live ? "/api/" : "/" },
    sitemap: new URL("/sitemap.xml", site.url).href,
  };
}
