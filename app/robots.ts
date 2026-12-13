import { site } from "@/lib/site";
export default function robots() {
  const live =
    process.env.VERCEL_ENV === "production" && !!process.env.SITE_URL;
  return {
    rules: { userAgent: "*", disallow: live ? "/api/" : "/" },
    sitemap: new URL("/sitemap.xml", site.url).href,
  };
}
