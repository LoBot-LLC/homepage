import type { Metadata } from "next";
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
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

export const metadata: Metadata = {
  title: {
    default: "LoBot LLC — AI-native business & logistics solutions",
    template: "%s | LoBot LLC",
  },
  description:
    "LoBot LLC is an AI-native startup that creates business solutions enabling large enterprises to make future-ready strategic decisions.",
  applicationName: "LoBot LLC",
  keywords: ["AI", "logistics", "business intelligence", "energy forecasts", "TecnoIndicator", "open source"],
  metadataBase: new URL("https://lobotllc.vercel.app"),
  openGraph: {
    type: "website",
    siteName: "LoBot LLC",
    title: "LoBot LLC — Decision intelligence, in orbit",
    description: "AI-native business and logistics solutions with transparent, long-horizon forecasts.",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#050816",
};

// Applies the saved/system theme before paint to avoid a flash of the wrong theme.
const themeScript = `(function(){try{var p=localStorage.getItem('lobot-theme')||'dark';var d=p==='dark'||(p==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);var l=localStorage.getItem('lobot-lang');if(l)document.documentElement.lang=l;}catch(e){document.documentElement.classList.add('dark');}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="relative min-h-screen antialiased space-main">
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
          <main className="world-main relative z-10">{children}</main>
          <Footer />
        </Providers>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
