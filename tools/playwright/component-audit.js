import { expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

export const readComponentAuditManifest = async (manifestUrl) =>
  JSON.parse(await readFile(fileURLToPath(manifestUrl), "utf8"));

export const inspectComponentOccurrences = (page, manifest) =>
  page.evaluate(async (contract) => {
    const showcaseLoader = window.__shlzShowcaseLoader;
    if (showcaseLoader?.state === "loading") {
      try {
        await showcaseLoader.load();
      } catch (error) {
        throw new Error("Showcase loading failed before component inventory", {
          cause: error,
        });
      }
    }
    if (showcaseLoader?.state === "error")
      throw new Error("Showcase loader is in an error state");

    const classifiedIds = new Set(
      contract.occurrences.map((occurrence) => occurrence.id),
    );
    const roots = [...document.querySelectorAll(contract.rootSelector)];
    const occurrences = roots.map(
      (root) => root.dataset.componentAuditId ?? null,
    );
    const legacy = contract.legacySelectors.flatMap((selector) =>
      [...document.querySelectorAll(selector)].map((element) => ({
        selector,
        diagnostic: contract.diagnosticBoundaries.some((boundary) =>
          element.closest(boundary),
        ),
        classified: (() => {
          for (let node = element; node; node = node.parentElement) {
            if (classifiedIds.has(node.dataset.componentAuditId)) return true;
          }
          return false;
        })(),
      })),
    );

    return {
      occurrences,
      unclassifiedLegacy: legacy.filter(
        ({ diagnostic, classified }) => !diagnostic && !classified,
      ),
      diagnosticLegacy: legacy.filter(({ diagnostic }) => diagnostic).length,
    };
  }, manifest);

export const expectClassifiedComponentOccurrences = async (page, manifest) => {
  const inventory = await inspectComponentOccurrences(page, manifest);
  const expectedIds = manifest.occurrences.map(({ id }) => id).sort();

  const context = `${manifest.component}: ${JSON.stringify(inventory)}`;
  expect(inventory.occurrences.every(Boolean), context).toBe(true);
  expect(new Set(inventory.occurrences).size, context).toBe(
    inventory.occurrences.length,
  );
  expect(inventory.occurrences.sort(), context).toEqual(expectedIds);
  expect(inventory.unclassifiedLegacy, context).toEqual([]);
  if (Number.isInteger(manifest.diagnosticOccurrenceCount))
    expect(inventory.diagnosticLegacy, context).toBe(
      manifest.diagnosticOccurrenceCount,
    );

  return inventory;
};
