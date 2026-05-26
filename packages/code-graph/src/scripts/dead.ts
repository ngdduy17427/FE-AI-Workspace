import { readFileSync, existsSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";
import type { CodeGraph, SymbolNode } from "../index.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const WORKSPACE_ROOT = resolve(__dirname, "../../../..");
const GRAPH_PATH = resolve(WORKSPACE_ROOT, "code-graph.json");

if (!existsSync(GRAPH_PATH)) {
  console.error("code-graph.json not found. Run 'pnpm graph:index' first.");
  process.exit(1);
}

const graph: CodeGraph = JSON.parse(readFileSync(GRAPH_PATH, "utf-8"));

// Build set of node IDs that have incoming edges (excluding "contains")
const referencedIds = new Set<string>();
for (const edge of graph.edges) {
  if (edge.kind !== "contains") referencedIds.add(edge.to);
}

// Dead exported symbols: exported but never referenced from outside
const deadSymbols: SymbolNode[] = [];
// Dead files: no other node imports from them (no incoming "imports" edge)
const deadFiles: string[] = [];

for (const [id, node] of Object.entries(graph.nodes)) {
  if (node.type === "symbol") {
    if (node.exported && !referencedIds.has(id)) deadSymbols.push(node);
  } else {
    // file node: dead if no one has an "imports" edge pointing to it or its symbols
    const hasIncomingImport = graph.edges.some(
      (e) => e.kind === "imports" && (e.to === id || (e.to.startsWith(id + "::") && !e.from.startsWith(id)))
    );
    if (!hasIncomingImport) deadFiles.push(id);
  }
}

// ── Report ────────────────────────────────────────────────────────────────────

if (deadSymbols.length === 0 && deadFiles.length === 0) {
  console.log("No dead exports or unreferenced files found.");
  process.exit(0);
}

if (deadSymbols.length > 0) {
  console.log(`${deadSymbols.length} dead exported symbol(s):\n`);

  const byKind = new Map<string, SymbolNode[]>();
  for (const sym of deadSymbols) {
    const list = byKind.get(sym.kind) ?? [];
    list.push(sym);
    byKind.set(sym.kind, list);
  }

  for (const [kind, syms] of [...byKind.entries()].sort()) {
    console.log(`  ${kind}:`);
    for (const sym of syms) {
      const loc = `${sym.file}:${sym.loc.start}`;
      console.log(`    ${sym.name}  (${sym.package ?? "no package"})  ${loc}`);
    }
  }
}

if (deadFiles.length > 0) {
  console.log(`\n${deadFiles.length} file(s) never imported:\n`);
  for (const f of deadFiles) console.log(`  ${f}`);
}
