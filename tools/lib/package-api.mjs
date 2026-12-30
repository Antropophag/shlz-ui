import { readFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";

const options = {
  strict: true,
  types: [],
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  target: ts.ScriptTarget.ES2022,
  resolveJsonModule: true,
  noEmit: true,
};

export async function captureApi(modules, packages) {
  const api = {};
  for (const name of packages) {
    const dir = path.resolve(modules, "@shlz", name);
    const manifest = JSON.parse(
      await readFile(path.join(dir, "package.json"), "utf8"),
    );
    const entries = {};
    const files = {};
    for (const [key, target] of Object.entries(manifest.exports)) {
      const js = typeof target === "string" ? target : target.import;
      if (!js?.endsWith(".js")) continue;
      const runtime = Object.keys(
        await import(pathToFileURL(path.resolve(dir, js)).href),
      ).sort();
      entries[key] = { runtime, types: target.types ?? null };
    }
    if (!Object.keys(entries).length) continue;
    const roots = Object.values(entries)
      .filter((e) => e.types)
      .map((e) => path.resolve(dir, e.types));
    // Keep supporting declarations for resolution, never as comparison roots.
    const program = ts.createProgram(roots, options);
    for (const file of program.getSourceFiles()) {
      if (file.fileName.startsWith(dir + path.sep))
        files[path.relative(dir, file.fileName).split(path.sep).join("/")] =
          file.text;
    }
    api[manifest.name] = { version: manifest.version, entries, files };
  }
  return api;
}

function declarations(before, after) {
  const files = new Map();
  const roots = new Map();
  for (const [side, api] of Object.entries({ before, after })) {
    for (const [name, pkg] of Object.entries(api)) {
      const dir = path.resolve(".api", side, name);
      for (const [file, text] of Object.entries(pkg.files)) {
        // A private brand is nominal across builds even for identical classes.
        files.set(
          path.resolve(dir, file),
          text.replace(/^\s*#private;\s*$/gm, ""),
        );
      }
      for (const [key, entry] of Object.entries(pkg.entries))
        if (entry.types)
          roots.set(`${side}:${name}:${key}`, path.resolve(dir, entry.types));
    }
  }
  const host = ts.createCompilerHost(options);
  const { fileExists, readFile, directoryExists } = host;
  host.fileExists = (file) => files.has(file) || fileExists(file);
  host.readFile = (file) => files.get(file) ?? readFile(file);
  host.directoryExists = (dir) =>
    dir.startsWith(path.resolve(".api") + path.sep) || directoryExists(dir);
  const program = ts.createProgram([...roots.values()], options, host);
  const errors = ts.getPreEmitDiagnostics(program);
  if (errors.length) throw new Error(ts.formatDiagnostics(errors, host));
  const checker = program.getTypeChecker();
  function symbols(side, name, key) {
    const result = new Map();
    const root = roots.get(`${side}:${name}:${key}`);
    if (!root) return result;
    const module = checker.getSymbolAtLocation(program.getSourceFile(root));
    if (!module) throw new Error(`Not a module: ${name} ${key}`);
    for (const exported of checker.getExportsOfModule(module)) {
      const symbol =
        exported.flags & ts.SymbolFlags.Alias
          ? checker.getAliasedSymbol(exported)
          : exported;
      if (symbol.flags & ts.SymbolFlags.Type) {
        // Instances are produced by constructors; adding a method is compatible.
        const kind = symbol.flags & ts.SymbolFlags.Class ? "instance" : "type";
        result.set(
          `${kind} ${exported.name}`,
          checker.getDeclaredTypeOfSymbol(symbol),
        );
      }
      if (
        symbol.flags & ts.SymbolFlags.Value &&
        !checker.getTypeOnlyAliasDeclaration(exported)
      )
        result.set(`value ${exported.name}`, checker.getTypeOfSymbol(symbol));
    }
    return result;
  }
  return { symbols, checker };
}

function diffSymbols(label, left, right, checker) {
  const changes = [];
  for (const [id, type] of left) {
    if (!right.has(id)) {
      changes.push(`- ${label} ${id}`);
      continue;
    }
    if (!type) continue;
    const candidate = right.get(id);
    // Existing inputs must fit the new type; new values must satisfy old consumers.
    const compatible = id.startsWith("type ")
      ? checker.isTypeAssignableTo(type, candidate)
      : checker.isTypeAssignableTo(candidate, type);
    if (!compatible) changes.push(`! ${label} ${id}`);
  }
  for (const id of right.keys())
    if (!left.has(id)) changes.push(`+ ${label} ${id}`);
  return changes;
}

export function compareApi(before, after) {
  const { symbols, checker } = declarations(before, after);
  const changes = [];
  for (const name of new Set([...Object.keys(before), ...Object.keys(after)])) {
    const old = before[name]?.entries ?? {};
    const next = after[name]?.entries ?? {};
    for (const key of new Set([...Object.keys(old), ...Object.keys(next)])) {
      const label = name + key.slice(1);
      if (!old[key] || !next[key]) {
        changes.push(`${old[key] ? "-" : "+"} ${label}`);
        continue;
      }
      const left = symbols("before", name, key);
      const right = symbols("after", name, key);
      for (const id of old[key].runtime) left.set(`JS ${id}`, null);
      for (const id of next[key].runtime) right.set(`JS ${id}`, null);
      changes.push(...diffSymbols(label, left, right, checker));
    }
  }
  return changes.sort();
}
