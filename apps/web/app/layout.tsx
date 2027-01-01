import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, JetBrains_Mono } from "next/font/google";
import { SiteHeader } from "../src/components/ui/site-header";
import { shortcutScript } from "../src/features/command-bar/shortcut";
import { AppUpdate } from "../src/features/offline/app-update";
import { SITE_URL } from "../src/lib/site";
import "./globals.css";

// Downloaded when the site is built and served by the site itself.
const ui = Hanken_Grotesk({
  variable: "--font-ui",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});
const code = JetBrains_Mono({
  variable: "--font-code",
  subsets: ["latin"],
  weight: "400",
  fallback: ["monospace"],
  adjustFontFallback: false, // The adjusted fallback is Arial, which isn't a code font.
});

export const metadata: Metadata = {
  metadataBase: SITE_URL,
  openGraph: { type: "website", siteName: "HelperUtils" },
  twitter: { card: "summary" },
  title: {
    default: "HelperUtils: developer tools in under 3 seconds",
    template: "%s | HelperUtils",
  },
  description:
    "Format JSON, decode a JWT, convert a timestamp, test a regex and more. Free, fast, and private: tools run in your browser.",
};

export const viewport: Viewport = { themeColor: "#121319" };

/** Every page is built in advance; nothing is rendered per visitor. */
export const ensureStatic = "navigation";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${ui.variable} ${code.variable}`}>
      <body>
        <script dangerouslySetInnerHTML={{ __html: shortcutScript }} />
        <SiteHeader />
        {children}
        <AppUpdate />
      </body>
    </html>
  );
}
