import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ToolRegistry, defaultOptions, sampleFor } from "@helperutils/core";
import { loadTool, manifests } from "@helperutils/tools";
import { ToolRunner } from "../../src/features/tool-runner/tool-runner";

const registry = new ToolRegistry(manifests);

export function generateStaticParams() {
  return manifests.map(({ id }) => ({ toolId: id }));
}

export async function generateMetadata({ params }: PageProps<"/[toolId]">): Promise<Metadata> {
  const manifest = registry.get((await params).toolId);
  return manifest ? { title: manifest.name, description: manifest.description } : {};
}

/** Runs a tool on its sample while building, so its page arrives with a result in it. */
async function runOnSample(id: string) {
  "use cache";
  const { manifest, run } = await loadTool(id);
  const options = defaultOptions(manifest);
  return run(sampleFor(manifest, options) ?? "", options);
}

export default async function ToolPage({ params }: PageProps<"/[toolId]">) {
  const manifest = registry.get((await params).toolId);
  if (!manifest) notFound();

  const initialResult = manifest.varies ? undefined : await runOnSample(manifest.id);

  return (
    <main className="page">
      <h1>{manifest.name}</h1>
      <p className="lead">{manifest.description}</p>
      <ToolRunner manifest={manifest} initialResult={initialResult} />
      {manifest.help && (
        <div className="help">
          {manifest.help.map(({ heading, text }) => (
            <section key={heading}>
              <h2>{heading}</h2>
              <p>{text}</p>
            </section>
          ))}
        </div>
      )}
    </main>
  );
}
