import { readFileSync, existsSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";
import type { CodeGraph } from "../index.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const WORKSPACE_ROOT = resolve(__dirname, "../../../..");
const GRAPH_PATH = resolve(WORKSPACE_ROOT, "code-graph.json");

if (!existsSync(GRAPH_PATH)) {
  console.error("code-graph.json not found. Run 'pnpm graph:index' first.");
  process.exit(1);
}

const graph: CodeGraph = JSON.parse(readFileSync(GRAPH_PATH, "utf-8"));

// ── Generic DFS cycle finder ──────────────────────────────────────────────────

function findCycles(adjacency: Map<string, Set<string>>): string[][] {
  const cycles: string[][] = [];
  const enum Color { WHITE, GRAY, BLACK }
  const color = new Map<string, Color>();
  const path: string[] = [];

  for (const id of adjacency.keys()) color.set(id, Color.WHITE);

  function dfs(node: string): void {
    color.set(node, Color.GRAY);
    path.push(node);

    for (const neighbor of adjacency.get(node) ?? []) {
      if (color.get(neighbor) === Color.GRAY) {
        const start = path.indexOf(neighbor);
        cycles.push([...path.slice(start)]);
      } else if ((color.get(neighbor) ?? Color.WHITE) === Color.WHITE) {
        dfs(neighbor);
      }
    }

    path.pop();
    color.set(node, Color.BLACK);
  }

  for (const node of adjacency.keys()) {
    if (color.get(node) === Color.WHITE) dfs(node);
  }

  return cycles;
}

function buildAdjacency(nodeFilter: (id: string) => boolean, edgeKinds: Set<string>): Map<string, Set<string>> {
  const adj = new Map<string, Set<string>>();

  for (const id of Object.keys(graph.nodes)) {
    if (nodeFilter(id)) adj.set(id, new Set());
  }

  for (const edge of graph.edges) {
    if (!edgeKinds.has(edge.kind)) continue;
    if (!adj.has(edge.from) || !adj.has(edge.to)) continue;
    adj.get(edge.from)!.add(edge.to);
  }

  return adj;
}

function report(label: string, cycles: string[][]): void {
  if (cycles.length === 0) {
    console.log(`${label}: no cycles found.`);
    return;
  }
  console.log(`${label}: ${cycles.length} cycle(s) found.\n`);
  for (let i = 0; i < cycles.length; i++) {
    const cycle = cycles[i];
    console.log(`  Cycle ${i + 1} (${cycle.length} nodes):`);
    for (const node of cycle) console.log(`    -> ${node}`);
    console.log(`    -> ${cycle[0]} (back)\n`);
  }
}

// ── File-level cycles (imports) ───────────────────────────────────────────────

const fileAdj = buildAdjacency(
  (id) => graph.nodes[id]?.type === "file",
  new Set(["imports"])
);
const fileCycles = findCycles(fileAdj);
report("File-level import cycles", fileCycles);

// ── Symbol-level cycles (uses + imports between symbols) ─────────────────────

const symAdj = buildAdjacency(
  (id) => graph.nodes[id]?.type === "symbol",
  new Set(["uses", "imports"])
);
const symCycles = findCycles(symAdj);
report("\nSymbol-level cycles (uses/imports)", symCycles);
