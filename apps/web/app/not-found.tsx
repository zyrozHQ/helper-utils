import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="page">
      <h1>This page doesn&apos;t exist</h1>
      <p className="lead">The address may be mistyped, or the tool isn&apos;t built yet.</p>
      <Link href="/">See all tools</Link>
    </main>
  );
}
