import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./fonts.css";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SmoothScroll } from "@/components/fx/SmoothScroll";
import { Cursor } from "@/components/fx/Cursor";
import { Preloader } from "@/components/fx/Preloader";
import { ScrollRail } from "@/components/fx/ScrollRail";
import { WorldCanvas } from "@/components/world/WorldCanvas";
import { JsonLd } from "@/components/seo/JsonLd";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import {
  BASE_OPEN_GRAPH,
  ROUTE_SEO,
  SITE_NAME,
  SITE_URL,
  absoluteUrl,
  organizationSchema,
  websiteSchema,
} from "@/lib/seo";

/**
 * Site-wide metadata. `metadataBase` makes every relative URL (icons, file-based
 * OG cards) absolute; `title.template` appends the brand to each page title.
 * Per-route metadata comes from `pageMetadata()` in `@/lib/seo`.
 */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: ROUTE_SEO.home.title,
    template: `%s | ${SITE_NAME}`,
  },
  description: ROUTE_SEO.home.description,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME, url: absoluteUrl("/about") }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "technology",
  openGraph: {
    ...BASE_OPEN_GRAPH,
    type: "website",
    title: ROUTE_SEO.home.title,
    description: ROUTE_SEO.home.description,
    url: absoluteUrl("/"),
  },
  twitter: {
    card: "summary_large_image",
    title: ROUTE_SEO.home.title,
    description: ROUTE_SEO.home.description,
  },
  formatDetection: { email: false, address: false, telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#04070d" },
    { media: "(prefers-color-scheme: light)", color: "#f4fbfa" },
  ],
  colorScheme: "dark light",
};

// Applies the saved/system theme before paint to avoid a flash of the wrong theme.
const themeScript = `(function(){try{var p=localStorage.getItem('lobot-theme')||'system';var d=p==='dark'||(p==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(d)document.documentElement.classList.add('dark');var l=localStorage.getItem('lobot-lang');if(l)document.documentElement.lang=l;}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="relative min-h-screen antialiased">
        <JsonLd data={[organizationSchema(), websiteSchema()]} />
        <Providers>
          <SmoothScroll />
          <div className="atmosphere" aria-hidden="true" />
          <WorldCanvas />
          <div className="vignette" aria-hidden="true" />
          <div className="grain" aria-hidden="true" />
          <Cursor />
          <Preloader />
          <Navbar />
          <ScrollRail />
          <main className="relative z-10">{children}</main>
          <Footer />
        </Providers>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
