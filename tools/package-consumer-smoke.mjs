import { execFile } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { captureApi, compareApi } from "./lib/package-api.mjs";
import {
  PACKAGE_NAMES,
  validateCandidateManifest,
  validateRegistryConfiguration,
} from "./lib/release.mjs";

const exec = promisify(execFile);
const root = process.cwd();
const packages = ["tokens", "icons", "styles", "behaviors"];
const manifestOption = process.argv.indexOf("--manifest");
const registryManifest =
  manifestOption < 0 ? null : process.argv[manifestOption + 1];
const temporaryDirectory = await mkdtemp(
  path.join(tmpdir(), "shlz-package-consumer-"),
);
const tarballDirectory = path.join(temporaryDirectory, "tarballs");
const consumerDirectory = path.join(temporaryDirectory, "consumer");

async function run(command, args, cwd = root) {
  return exec(command, args, { cwd, maxBuffer: 10 * 1024 * 1024 });
}

try {
  let installTargets;
  if (registryManifest) {
    validateRegistryConfiguration(process.env, "verify");
    const candidate = JSON.parse(await readFile(registryManifest, "utf8"));
    validateCandidateManifest(candidate);
    installTargets = PACKAGE_NAMES.map(
      (name) => `${name}@${candidate.releaseVersion}`,
    );
  } else {
    await run("npm", ["run", "build:packages"]);
    await mkdir(tarballDirectory);
    installTargets = [];
    for (const packageName of packages) {
      const packageDirectory = path.join(root, "packages", packageName);
      const packageJson = JSON.parse(
        await readFile(path.join(packageDirectory, "package.json"), "utf8"),
      );
      const { stdout } = await run(
        "npm",
        ["pack", ".", "--json", "--pack-destination", tarballDirectory],
        packageDirectory,
      );
      const packResult = JSON.parse(stdout);
      const [{ filename, files }] = Array.isArray(packResult)
        ? packResult
        : Object.values(packResult);
      if (!files.some(({ path: file }) => file.startsWith("dist/"))) {
        throw new Error(`@shlz/${packageName} tarball has no dist files`);
      }
      const packedFiles = files.map(({ path: file }) => file);
      for (const exported of Object.values(packageJson.exports).flatMap(
        (target) =>
          typeof target === "string" ? [target] : Object.values(target),
      )) {
        const packedTarget = exported.replace(/^\.\//, "");
        const matches = packedTarget.includes("*")
          ? packedFiles.some((file) =>
              file.startsWith(packedTarget.slice(0, packedTarget.indexOf("*"))),
            )
          : packedFiles.includes(packedTarget);
        if (!matches) {
          throw new Error(
            `${packageJson.name} export ${exported} is absent from its tarball`,
          );
        }
      }
      installTargets.push(path.join(tarballDirectory, filename));
    }
  }

  await mkdir(consumerDirectory);
  await writeFile(
    path.join(consumerDirectory, "package.json"),
    `${JSON.stringify({ name: "shlz-package-consumer-smoke", private: true, type: "module" }, null, 2)}\n`,
  );
  await run(
    "npm",
    [
      "install",
      "--ignore-scripts",
      "--no-audit",
      "--no-fund",
      "--package-lock=false",
      ...installTargets,
    ],
    consumerDirectory,
  );

  if (!registryManifest) {
    const baseline = path.join(root, "tools/fixtures/package-api.json");
    const current = await captureApi(
      path.join(consumerDirectory, "node_modules"),
      packages,
    );
    if (process.argv.includes("--write-api-baseline")) {
      await writeFile(baseline, JSON.stringify(current, null, 2) + "\n");
    } else {
      const { breaking, additions } = compareApi(
        JSON.parse(await readFile(baseline, "utf8")),
        current,
      );
      const changes = [...breaking, ...additions];
      console.log(
        "Public package API:",
        changes.length ? `\n${changes.join("\n")}` : "unchanged",
      );
      if (breaking.length)
        throw new Error("Breaking API change; see docs/package-api.md");
    }
  }

  await writeFile(
    path.join(consumerDirectory, "verify.mjs"),
    `import { access, readFile } from "node:fs/promises";

const moduleExports = ${JSON.stringify([
      "@shlz/tokens",
      "@shlz/icons",
      "@shlz/behaviors",
      "@shlz/behaviors/select",
      "@shlz/behaviors/dropdown",
      "@shlz/behaviors/popover",
      "@shlz/behaviors/tooltip",
      "@shlz/behaviors/tabs",
      "@shlz/behaviors/modal",
      "@shlz/behaviors/drawer",
      "@shlz/behaviors/file-upload",
      "@shlz/behaviors/calendar",
      "@shlz/behaviors/calendar-grid",
      "@shlz/behaviors/date-field",
      "@shlz/behaviors/date-picker",
      "@shlz/behaviors/browser",
    ])};
for (const specifier of moduleExports) await import(specifier);

const assetExports = ${JSON.stringify([
      "@shlz/tokens/tokens.json",
      "@shlz/tokens/tokens.css",
      "@shlz/tokens/provenance.json",
      "@shlz/icons/manifest.json",
      "@shlz/icons/compatibility-aliases.json",
      "@shlz/icons/sprite.svg",
      "@shlz/styles",
      "@shlz/styles/shlz.css",
    ])};
for (const specifier of assetExports) {
  await access(new URL(import.meta.resolve(specifier)));
}

const manifestPath = new URL(import.meta.resolve("@shlz/icons/manifest.json"));
const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
const representativeFiles = ["icons/", "file-types/"].map((prefix) =>
  manifest.find(({ file }) => file.startsWith(prefix))?.file,
);
if (representativeFiles.some((file) => !file)) {
  throw new Error("Packed icon manifest lacks an exported wildcard family");
}
for (const file of representativeFiles) {
  await access(new URL(import.meta.resolve(\`@shlz/icons/\${file}\`)));
}
`,
  );
  await run("node", ["verify.mjs"], consumerDirectory);

  console.log(
    `Installed and consumed ${packages.length} ${registryManifest ? "registry" : "packed"} SHLZ packages from a clean project.`,
  );
} finally {
  await rm(temporaryDirectory, { recursive: true, force: true });
}
