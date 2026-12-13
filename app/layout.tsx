import type { Metadata } from "next";
import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/playfair-display/wght.css";
import "@fontsource-variable/playfair-display/wght-italic.css";
import "./globals.css";
import "./practice.css";
import { site } from "@/lib/site";
import { contactMode } from "@/lib/config";
import { ContactProvider } from "@/components/contact";
import { Header, Wordmark } from "@/components/header";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    template: "%s | " + site.name,
    default:
      "AI consulting and training for estate planning firms | " + site.name,
  },
  description: site.description,
  openGraph: {
    type: "website",
    siteName: site.name,
    images: [site.socialImage],
  },
  robots: {
    index: process.env.VERCEL_ENV === "production" && !!process.env.SITE_URL,
    follow: true,
  },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <ContactProvider mode={contactMode()}>
          <Header />
          <main id="main">{children}</main>
          <footer>
            <div className="wrap">
              <Wordmark />
              <p>
                AI consulting and training for law firms · ©{" "}
                {new Date().getFullYear()}
              </p>
              <a href="/privacy">Privacy</a>
              <a href={site.profile}>LinkedIn</a>
            </div>
          </footer>
        </ContactProvider>
      </body>
    </html>
  );
}
