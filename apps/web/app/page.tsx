import { ToolRegistry } from "@helperutils/core";
import { manifests } from "@helperutils/tools";

const registry = new ToolRegistry(manifests);

export default function Home() {
  return (
    <main className="home">
      <h1>HelperUtils</h1>
      <p>Every developer tool you need, in under 3 seconds. Free, fast, and private.</p>
      <p data-testid="tool-count">
        {registry.size === 0 ? "Tools are on the way." : `${registry.size} tools available.`}
      </p>
    </main>
  );
}
