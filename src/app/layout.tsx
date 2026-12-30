import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./fonts.css";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { SkipLink } from "@/components/SkipLink";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SmoothScroll } from "@/components/fx/SmoothScroll";
import { SpaceScene } from "@/components/space/SpaceScene";
import { SpaceMotion } from "@/components/space/SpaceMotion";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

export const metadata: Metadata = {
  title: { default: "LoBot LLC — AI-native business & logistics solutions", template: "%s | LoBot LLC" },
  description: "LoBot LLC is an AI-native startup that creates business solutions enabling large enterprises to make future-ready strategic decisions.",
};

// Apply saved preferences before paint. Dark is the default mission-control
// theme; visitors can still choose light or follow their system preference.
const themeScript = `(function(){try{var p=localStorage.getItem('lobot-theme')||'dark';var d=p==='dark'||(p==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);var l=localStorage.getItem('lobot-lang');if(l)document.documentElement.lang=l;}catch(e){document.documentElement.classList.add('dark');}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body className="min-h-screen antialiased">
        <Providers>
          <SkipLink />
          <SmoothScroll />
          <SpaceScene />
          <SpaceMotion />
          <Navbar />
          <div id="main-content" tabIndex={-1} className="main-content">
            <main>{children}</main>
          </div>
          <Footer />
        </Providers>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
