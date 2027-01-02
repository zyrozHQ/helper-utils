import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "../src/components/ui/site-header";
import { WORKBENCH_PATH } from "../src/lib/site";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="page">
        <h1>This page doesn&apos;t exist</h1>
        <p className="lead">The address may be mistyped, or the tool isn&apos;t built yet.</p>
        <Link href={WORKBENCH_PATH}>See all tools</Link>
      </main>
    </>
  );
}
