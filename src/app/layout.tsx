import type { Metadata, Viewport } from "next";
import { ConsentBanner } from "@/components/site/ConsentBanner";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { Observers } from "@/components/site/Observers";
import { StickyCta } from "@/components/site/StickyCta";
import { SiteJsonLd } from "@/components/seo/JsonLd";
import { SITE_DESCRIPTION, SITE_TITLE } from "@/components/seo/metadata";
import { OPERATOR, OPERATOR_HANDLE, SITE_NAME, SITE_URL } from "@/lib/site";
import { fontDisplay, fontMono, fontText } from "./fonts";
import { PostHogProvider } from "./providers";
import "./globals.css";

// Defaults for any route that sets nothing (the 404). Pages restate their own via pageMetadata().
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: OPERATOR, url: `${SITE_URL}/about` }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  // Indexing is the default, so only the preview limits are set (the 404 keeps Next's own noindex unopposed).
  robots: { googleBot: { "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  openGraph: { type: "website", siteName: SITE_NAME, locale: "en_IN", title: SITE_TITLE, description: SITE_DESCRIPTION },
  twitter: {
    card: "summary_large_image",
    site: OPERATOR_HANDLE,
    creator: OPERATOR_HANDLE,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#EEE8D8" },
    { media: "(prefers-color-scheme: dark)", color: "#0D1417" },
  ],
};

/**
 * Runs before first paint: marks JS as available (so reveal motion can hide
 * below-the-fold content) and applies a saved theme with no flash. If the app
 * never hydrates, the js class is removed after 4s so nothing stays hidden.
 */
const HEAD_SCRIPT = `(function(){var d=document.documentElement;d.classList.add('js');try{var t=localStorage.getItem('sz-theme');if(t==='dark'||t==='light')d.dataset.theme=t}catch(e){}setTimeout(function(){if(!window.__szReady)d.classList.remove('js')},4000)})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${fontDisplay.variable} ${fontText.variable} ${fontMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: HEAD_SCRIPT }} />
      </head>
      <body className="min-h-svh bg-bg font-sans text-ink">
        <SiteJsonLd />
        <PostHogProvider>
          <Header />
          <main id="main" className="pt-[var(--header)]">
            {children}
          </main>
          <Footer />
          <StickyCta />
          <ConsentBanner />
          <Observers />
        </PostHogProvider>
      </body>
    </html>
  );
}
