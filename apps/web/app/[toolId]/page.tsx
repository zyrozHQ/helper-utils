import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ToolRegistry, defaultOptions } from "@helperutils/core";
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

export default async function ToolPage({ params }: PageProps<"/[toolId]">) {
  const manifest = registry.get((await params).toolId);
  if (!manifest) notFound();

  // Run on the sample while building, so the page arrives with a result in it.
  const tool = await loadTool(manifest.id);
  const initialResult = await tool.run(manifest.sample ?? "", defaultOptions(manifest));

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
