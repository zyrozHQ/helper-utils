import type { ToolManifest } from "./tool.js";

/** Read-only lookup over tool manifests. Plugins are loaded separately (lazily) by id. */
export class ToolRegistry {
  readonly #byId = new Map<string, ToolManifest>();

  constructor(manifests: readonly ToolManifest[]) {
    for (const manifest of manifests) {
      if (this.#byId.has(manifest.id)) {
        throw new Error(`Duplicate tool id "${manifest.id}"`);
      }
      this.#byId.set(manifest.id, manifest);
    }
  }

  get size(): number {
    return this.#byId.size;
  }

  get(id: string): ToolManifest | undefined {
    return this.#byId.get(id);
  }

  list(): ToolManifest[] {
    return [...this.#byId.values()];
  }

  byCategory(category: string): ToolManifest[] {
    return this.list().filter((manifest) => manifest.category === category);
  }
}
