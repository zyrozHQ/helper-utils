import type { Metadata } from "next";
import { LandingPage } from "../src/features/landing/landing-page";

export const metadata: Metadata = {
  title: { absolute: "HelperUtils: copy, press, see the answer" },
  description:
    "A tiny Mac app with 250 developer tools: copy a JWT, some JSON or a timestamp, press one shortcut, see the answer. Free, open source, offline. Try the tools in your browser today.",
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: "HelperUtils", url: "/" },
};

export default function Home() {
  return <LandingPage />;
}
