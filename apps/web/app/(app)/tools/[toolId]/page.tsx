import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ToolRegistry, defaultOptions, sampleFor } from "@helperutils/core";
import { loadTool, manifests } from "@helperutils/tools";
import { OpenInWorkbench } from "../../../../src/features/tool-runner/open-in-workbench";
import { ToolRunner } from "../../../../src/features/tool-runner/tool-runner";
import { siteAddress, toolPath } from "../../../../src/lib/site";

const registry = new ToolRegistry(manifests);

export function generateStaticParams() {
  return manifests.map(({ id }) => ({ toolId: id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/tools/[toolId]">): Promise<Metadata> {
  const manifest = registry.get((await params).toolId);
  if (!manifest) return {};
  const { id, name: title, description } = manifest;
  return {
    title,
    description,
    alternates: { canonical: toolPath(id) },
    openGraph: { type: "website", siteName: "HelperUtils", title, description, url: toolPath(id) },
  };
}

/** Runs a tool on its sample while building, so its page arrives with a result in it. */
async function runOnSample(id: string) {
  "use cache";
  const { manifest, run } = await loadTool(id);
  const options = defaultOptions(manifest);
  return run(sampleFor(manifest, options) ?? "", options);
}

export default async function ToolPage({ params }: PageProps<"/tools/[toolId]">) {
  const manifest = registry.get((await params).toolId);
  if (!manifest) notFound();

  const initialResult = manifest.varies ? undefined : await runOnSample(manifest.id);

  return (
    <main className="page">
      <script
        type="application/ld+json"
        // The tool's details, for search engines. `<` is escaped so no text can end the script.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: manifest.name,
            description: manifest.description,
            url: siteAddress(toolPath(manifest.id)),
            applicationCategory: "DeveloperApplication",
            operatingSystem: "Any",
            isAccessibleForFree: true,
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          }).replace(/</g, "\\u003c"),
        }}
      />
      <div className="tool-head">
        <h1>{manifest.name}</h1>
        <OpenInWorkbench id={manifest.id} />
      </div>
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
