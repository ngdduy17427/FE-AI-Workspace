import { Project, ts, Node, VariableDeclarationKind } from "ts-morph";
import type { Symbol as MorphSymbol, ExportedDeclarations } from "ts-morph";
import { writeFileSync, readFileSync, existsSync, readdirSync } from "fs";
import { resolve, relative, join, dirname } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const WORKSPACE_ROOT = resolve(__dirname, "../../..");

// ─── Types ────────────────────────────────────────────────────────────────────

export type SymbolKind =
  | "Function"
  | "Class"
  | "Interface"
  | "Type"
  | "Enum"
  | "Constant"
  | "Variable"
  | "Module"
  | "Unknown";

export type EdgeKind = "contains" | "imports" | "extends" | "implements" | "uses";

export interface FileNode {
  type: "file";
  package: string | null;
  loc: number;
}

export interface SymbolNode {
  type: "symbol";
  name: string;
  kind: SymbolKind;
  file: string;
  package: string | null;
  exported: boolean;
  loc: { start: number; end: number };
}

export type GraphNode = FileNode | SymbolNode;

export interface GraphEdge {
  from: string;
  to: string;
  kind: EdgeKind;
}

export interface CodeGraph {
  meta: {
    generated: string;
    root: string;
    stats: {
      files: number;
      symbols: number;
      edges: number;
      packages: number;
    };
  };
  nodes: Record<string, GraphNode>;
  edges: GraphEdge[];
}

// ─── Workspace discovery ──────────────────────────────────────────────────────

interface PackageInfo {
  name: string;
  dir: string;
}

function findWorkspacePackages(): PackageInfo[] {
  const packages: PackageInfo[] = [];
  for (const wsDir of ["apps", "packages", "services", "backend"]) {
    const absDir = join(WORKSPACE_ROOT, wsDir);
    if (!existsSync(absDir)) continue;
    for (const entry of readdirSync(absDir)) {
      const pkgDir = join(absDir, entry);
      const pkgJsonPath = join(pkgDir, "package.json");
      if (!existsSync(pkgJsonPath)) continue;
      try {
        const pkg = JSON.parse(readFileSync(pkgJsonPath, "utf-8")) as { name?: string };
        if (pkg.name) packages.push({ name: pkg.name, dir: pkgDir });
      } catch { /* ignore */ }
    }
  }
  return packages;
}

function getPackageForFile(absPath: string, packages: PackageInfo[]): string | null {
  let best: PackageInfo | null = null;
  for (const pkg of packages) {
    if (absPath.startsWith(pkg.dir) && (!best || pkg.dir.length > best.dir.length)) {
      best = pkg;
    }
  }
  return best?.name ?? null;
}

function buildPathsMap(packages: PackageInfo[]): Record<string, string[]> {
  const paths: Record<string, string[]> = {};
  for (const pkg of packages) {
    const rel = relative(WORKSPACE_ROOT, pkg.dir).replace(/\\/g, "/");
    paths[pkg.name] = [`${rel}/src/index.ts`, `${rel}/src/index.tsx`];
    paths[`${pkg.name}/*`] = [`${rel}/src/*`];
  }
  return paths;
}

// ─── Symbol helpers ───────────────────────────────────────────────────────────

function resolveKind(decl: ExportedDeclarations): SymbolKind {
  if (Node.isFunctionDeclaration(decl)) return "Function";
  if (Node.isClassDeclaration(decl)) return "Class";
  if (Node.isInterfaceDeclaration(decl)) return "Interface";
  if (Node.isTypeAliasDeclaration(decl)) return "Type";
  if (Node.isEnumDeclaration(decl)) return "Enum";
  if (Node.isModuleDeclaration(decl)) return "Module";
  if (Node.isVariableDeclaration(decl)) {
    const init = decl.getInitializer();
    if (init && (Node.isArrowFunction(init) || Node.isFunctionExpression(init))) return "Function";
    if (decl.getVariableStatement()?.getDeclarationKind() === VariableDeclarationKind.Const) return "Constant";
    return "Variable";
  }
  return "Unknown";
}

function getDeclLoc(decl: ExportedDeclarations): { start: number; end: number } {
  return { start: decl.getStartLineNumber(), end: decl.getEndLineNumber() };
}

// ─── Indexer ──────────────────────────────────────────────────────────────────

function runIndex(): void {
  console.log("Scanning workspace packages...");
  const packages = findWorkspacePackages();
  console.log(`Found ${packages.length} packages`);

  const rootFwd = WORKSPACE_ROOT.replace(/\\/g, "/");

  const project = new Project({
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      jsx: ts.JsxEmit.ReactJSX,
      allowSyntheticDefaultImports: true,
      esModuleInterop: true,
      skipLibCheck: true,
      strict: false,
      baseUrl: WORKSPACE_ROOT,
      paths: buildPathsMap(packages),
    },
    skipAddingFilesFromTsConfig: true,
  });

  project.addSourceFilesAtPaths([
    `${rootFwd}/apps/*/src/**/*.{ts,tsx}`,
    `${rootFwd}/packages/*/src/**/*.{ts,tsx}`,
    `${rootFwd}/services/*/src/**/*.{ts,tsx}`,
    `${rootFwd}/backend/*/src/**/*.{ts,tsx}`,
    `!${rootFwd}/packages/code-graph/**/*`,
  ]);

  const sourceFiles = project.getSourceFiles();
  console.log(`Analyzing ${sourceFiles.length} source files...`);

  const nodes: Record<string, GraphNode> = {};
  const edges: GraphEdge[] = [];
  const edgeSet = new Set<string>();

  // absPath → (symbolName → nodeId)
  const fileSymbolMap = new Map<string, Map<string, string>>();

  function addEdge(from: string, to: string, kind: EdgeKind): void {
    const key = `${kind}|${from}|${to}`;
    if (!edgeSet.has(key)) {
      edgeSet.add(key);
      edges.push({ from, to, kind });
    }
  }

  function resolveToNodeId(sym: MorphSymbol): string | null {
    for (const decl of sym.getDeclarations()) {
      const fp = decl.getSourceFile().getFilePath();
      const nodeId = fileSymbolMap.get(fp)?.get(sym.getName());
      if (nodeId) return nodeId;
    }
    return null;
  }

  // ── Pass 1: nodes ─────────────────────────────────────────────────────────

  for (const sf of sourceFiles) {
    const absPath = sf.getFilePath();
    const relPath = relative(WORKSPACE_ROOT, absPath).replace(/\\/g, "/");
    const pkgName = getPackageForFile(absPath, packages);

    nodes[relPath] = { type: "file", package: pkgName, loc: sf.getEndLineNumber() };

    const symMap = new Map<string, string>();
    fileSymbolMap.set(absPath, symMap);

    const exportedNames = new Set<string>(sf.getExportedDeclarations().keys());

    // Collect every top-level declaration: exported + non-exported
    const allDecls: Array<{ name: string; decl: ExportedDeclarations }> = [];

    for (const [name, decls] of sf.getExportedDeclarations()) {
      for (const decl of decls) allDecls.push({ name, decl });
    }

    // Non-exported top-level declarations
    const addIfNew = (name: string | undefined, decl: ExportedDeclarations) => {
      if (name && !exportedNames.has(name)) allDecls.push({ name, decl });
    };

    sf.getFunctions().forEach((d) => addIfNew(d.getName(), d as ExportedDeclarations));
    sf.getClasses().forEach((d) => addIfNew(d.getName(), d as ExportedDeclarations));
    sf.getInterfaces().forEach((d) => addIfNew(d.getName(), d as ExportedDeclarations));
    sf.getTypeAliases().forEach((d) => addIfNew(d.getName(), d as ExportedDeclarations));
    sf.getEnums().forEach((d) => addIfNew(d.getName(), d as ExportedDeclarations));
    sf.getVariableDeclarations().forEach((d) => addIfNew(d.getName(), d as ExportedDeclarations));

    const seen = new Set<string>();
    for (const { name, decl } of allDecls) {
      if (seen.has(name)) continue;
      seen.add(name);

      const nodeId = `${relPath}::${name}`;
      symMap.set(name, nodeId);
      nodes[nodeId] = {
        type: "symbol",
        name,
        kind: resolveKind(decl),
        file: relPath,
        package: pkgName,
        exported: exportedNames.has(name),
        loc: getDeclLoc(decl),
      };
    }
  }

  // ── Pass 2: edges ─────────────────────────────────────────────────────────

  // Collect type reference targets from a declaration's type annotations only
  function typeRefTargets(decl: ExportedDeclarations): string[] {
    const targets: string[] = [];

    const walk = (typeNode: Node | undefined) => {
      if (!typeNode) return;
      typeNode.forEachDescendant((child) => {
        if (!Node.isTypeReference(child)) return;
        const type = child.getType();
        const sym = type.getAliasSymbol() ?? type.getSymbol();
        if (!sym) return;
        const id = resolveToNodeId(sym);
        if (id) targets.push(id);
      });
    };

    if (Node.isFunctionDeclaration(decl)) {
      decl.getParameters().forEach((p) => walk(p.getTypeNode()));
      walk(decl.getReturnTypeNode());
    } else if (Node.isVariableDeclaration(decl)) {
      const init = decl.getInitializer();
      if (init && Node.isArrowFunction(init)) {
        init.getParameters().forEach((p) => walk(p.getTypeNode()));
        walk(init.getReturnTypeNode());
      } else {
        walk(decl.getTypeNode());
      }
    } else if (Node.isInterfaceDeclaration(decl)) {
      decl.getProperties().forEach((p) => walk(p.getTypeNode()));
      decl.getMethods().forEach((m) => {
        m.getParameters().forEach((p) => walk(p.getTypeNode()));
        walk(m.getReturnTypeNode());
      });
    } else if (Node.isTypeAliasDeclaration(decl)) {
      walk(decl.getTypeNode());
    } else if (Node.isClassDeclaration(decl)) {
      decl.getProperties().forEach((p) => walk(p.getTypeNode()));
      decl.getMethods().forEach((m) => {
        m.getParameters().forEach((p) => walk(p.getTypeNode()));
        walk(m.getReturnTypeNode());
      });
    }

    return targets;
  }

  for (const sf of sourceFiles) {
    const absPath = sf.getFilePath();
    const relPath = relative(WORKSPACE_ROOT, absPath).replace(/\\/g, "/");
    const symMap = fileSymbolMap.get(absPath)!;

    // contains: file → each symbol
    for (const nodeId of symMap.values()) addEdge(relPath, nodeId, "contains");

    // imports: resolve each import declaration
    for (const imp of sf.getImportDeclarations()) {
      const resolved = imp.getModuleSpecifierSourceFile();
      if (!resolved) continue;

      const targetAbs = resolved.getFilePath();
      const targetRel = relative(WORKSPACE_ROOT, targetAbs).replace(/\\/g, "/");
      const targetSymMap = fileSymbolMap.get(targetAbs);

      const named = imp.getNamedImports().map((n) => n.getName());
      const def = imp.getDefaultImport()?.getText();

      if (named.length > 0) {
        for (const name of named) {
          const targetId = targetSymMap?.get(name);
          addEdge(relPath, targetId ?? targetRel, "imports");
        }
      } else if (def) {
        addEdge(relPath, targetSymMap?.get("default") ?? targetRel, "imports");
      } else {
        addEdge(relPath, targetRel, "imports");
      }
    }

    // extends / implements / uses — for both exported and non-exported decls
    const processDecl = (name: string, decl: ExportedDeclarations) => {
      const fromId = symMap.get(name) ?? relPath;

      if (Node.isClassDeclaration(decl)) {
        const base = decl.getBaseClass();
        if (base?.getSymbol()) {
          const id = resolveToNodeId(base.getSymbol()!);
          if (id) addEdge(fromId, id, "extends");
        }
        decl.getImplements().forEach((impl) => {
          const id = resolveToNodeId(impl.getType().getSymbol()!);
          if (id) addEdge(fromId, id, "implements");
        });
      }

      if (Node.isInterfaceDeclaration(decl)) {
        decl.getBaseDeclarations().forEach((base) => {
          const sym = base.getSymbol();
          if (sym) {
            const id = resolveToNodeId(sym);
            if (id) addEdge(fromId, id, "extends");
          }
        });
      }

      for (const targetId of typeRefTargets(decl)) {
        if (targetId !== fromId) addEdge(fromId, targetId, "uses");
      }
    };

    for (const [name, decls] of sf.getExportedDeclarations()) {
      for (const decl of decls) processDecl(name, decl);
    }

    sf.getFunctions().forEach((d) => { if (d.getName()) processDecl(d.getName()!, d as ExportedDeclarations); });
    sf.getClasses().forEach((d) => { if (d.getName()) processDecl(d.getName()!, d as ExportedDeclarations); });
    sf.getInterfaces().forEach((d) => processDecl(d.getName(), d as ExportedDeclarations));
    sf.getTypeAliases().forEach((d) => processDecl(d.getName(), d as ExportedDeclarations));
  }

  // ── Write output ──────────────────────────────────────────────────────────

  const fileCount = Object.values(nodes).filter((n) => n.type === "file").length;
  const symCount = Object.values(nodes).filter((n) => n.type === "symbol").length;

  const graph: CodeGraph = {
    meta: {
      generated: new Date().toISOString(),
      root: WORKSPACE_ROOT,
      stats: { files: fileCount, symbols: symCount, edges: edges.length, packages: packages.length },
    },
    nodes,
    edges,
  };

  writeFileSync(join(WORKSPACE_ROOT, "code-graph.json"), JSON.stringify(graph, null, 2), "utf-8");

  console.log("\ncode-graph.json written");
  console.log(`  Files:    ${fileCount}`);
  console.log(`  Symbols:  ${symCount}`);
  console.log(`  Edges:    ${edges.length}`);
  console.log(`  Packages: ${packages.length}`);
}

const [, , cmd = "index"] = process.argv;
if (cmd === "index") runIndex();
