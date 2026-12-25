import Link from "next/link";
import { manifests } from "@helperutils/tools";

export default function Home() {
  return (
    <main className="page">
      <h1>HelperUtils</h1>
      <p className="lead">
        Every developer tool you need, in under 3 seconds. Free, fast, and private.
      </p>
      <p data-testid="tool-count">
        {manifests.length === 1 ? "1 tool available." : `${manifests.length} tools available.`}
      </p>
      <ul className="tool-list">
        {manifests.map((manifest) => (
          <li key={manifest.id}>
            <Link href={`/${manifest.id}`}>{manifest.name}</Link>
            <p>{manifest.description}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
