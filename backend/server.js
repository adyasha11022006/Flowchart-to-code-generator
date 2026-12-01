import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

// ─── Helpers ──────────────────────────────────────────────────────────────────

function buildAdj(nodes, edges) {
  const adj = new Map();
  for (const n of nodes) adj.set(n.id, []);
  for (const e of edges) {
    const list = adj.get(e.source);
    if (list) list.push({ to: e.target, label: (e.label ?? "").trim() });
  }
  return adj;
}

function extractVars(nodes) {
  const vars = new Set();
  const RESERVED = new Set(["if","else","while","for","return","int","float","char","double"]);
  for (const n of nodes) {
    for (const m of n.label.matchAll(/\b([a-zA-Z_][a-zA-Z0-9_]*)\s*=/g)) {
      if (!RESERVED.has(m[1])) vars.add(m[1]);
    }
    if (n.type === "input") {
      for (const w of n.label.split(/[\s,;]+/)) {
        const v = w.replace(/[^a-zA-Z0-9_]/g, "");
        if (v && /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(v) && !RESERVED.has(v) && v.length <= 20)
          vars.add(v);
      }
    }
  }
  return [...vars].sort();
}

function condToCode(label) {
  return label.replace(/\?$/, "").trim()
    .replace(/\s+is\s+greater\s+than\s+/gi, " > ")
    .replace(/\s+is\s+less\s+than\s+/gi, " < ")
    .replace(/\s+is\s+equal\s+to\s+/gi, " == ")
    .replace(/\s+greater\s+than\s+/gi, " > ")
    .replace(/\s+less\s+than\s+/gi, " < ");
}

function inputVars(label) {
  return label.replace(/enter|read|input|get/gi, "").trim()
    .split(/[\s,;]+/).filter(v => /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(v));
}

function outToC(label) {
  const clean = label.replace(/print|output|display/gi, "").trim();
  if (!clean) return '"\\n"';
  if (/[a-zA-Z_]/.test(clean) && !clean.startsWith('"'))
    return `"Result: %d\\n", ${clean}`;
  return `"${clean}\\n"`;
}

// ─── Graph traversal (DFS + back-edge loop detection) ─────────────────────────

function traverse(startId, nodeMap, adj) {
  const chunks = [];
  const visited = new Set();
  const ancestors = new Set();

  function dfs(nodeId, stopAt) {
    if (!nodeId || nodeId === stopAt || visited.has(nodeId)) return;
    const node = nodeMap.get(nodeId);
    if (!node) return;
    visited.add(nodeId);
    ancestors.add(nodeId);
    const nexts = adj.get(nodeId) ?? [];

    if (node.type === "start") {
      for (const { to } of nexts) dfs(to, stopAt);
    } else if (node.type === "end") {
      chunks.push({ kind: "line", text: "END" });
    } else if (node.type === "input") {
      chunks.push({ kind: "line", text: `INPUT: ${node.label}` });
      for (const { to } of nexts) dfs(to, stopAt);
    } else if (node.type === "output") {
      chunks.push({ kind: "line", text: `OUTPUT: ${node.label}` });
      for (const { to } of nexts) dfs(to, stopAt);
    } else if (node.type === "process") {
      chunks.push({ kind: "line", text: `PROCESS: ${node.label}` });
      for (const { to } of nexts) dfs(to, stopAt);
    } else if (node.type === "decision") {
      const yesEdge = nexts.find(e => ["yes","true"].includes(e.label.toLowerCase())) ?? nexts[0];
      const noEdge  = nexts.find(e => ["no","false"].includes(e.label.toLowerCase())) ?? nexts[1];
      const yesLoop = yesEdge && ancestors.has(yesEdge.to);
      const noLoop  = noEdge  && ancestors.has(noEdge.to);

      if (yesLoop || noLoop) {
        const bodyEdge = yesLoop ? noEdge : yesEdge;
        chunks.push({ kind: "while_start", text: node.label });
        if (bodyEdge) dfs(bodyEdge.to, undefined);
        chunks.push({ kind: "while_end" });
      } else {
        const yesBranch = yesEdge?.to;
        const noBranch  = noEdge?.to;
        chunks.push({ kind: "if_start", text: node.label });
        if (yesBranch) dfs(yesBranch, noBranch);
        if (noBranch) {
          chunks.push({ kind: "if_else" });
          dfs(noBranch, undefined);
        }
        chunks.push({ kind: "if_end" });
      }
    }
    ancestors.delete(nodeId);
  }

  dfs(startId);
  return chunks;
}

// ─── Code generators ──────────────────────────────────────────────────────────

function genAlgorithm(nodes, edges) {
  const nodeMap = new Map(nodes.map(n => [n.id, n]));
  const adj = buildAdj(nodes, edges);
  const start = nodes.find(n => n.type === "start");
  if (!start) return "ERROR: No START node found.";

  const lines = ["ALGORITHM:", "==========", ""];
  let step = 1;
  const ind = [];
  const gi = () => ind.join("");
  lines.push(`Step ${step++}: BEGIN`);

  for (const c of traverse(start.id, nodeMap, adj)) {
    if (c.kind === "line") {
      lines.push(`Step ${step++}: ${gi()}${c.text}`);
    } else if (c.kind === "while_start") {
      lines.push(`Step ${step++}: ${gi()}WHILE (${c.text}) DO`);
      ind.push("  ");
    } else if (c.kind === "while_end") {
      ind.pop();
      lines.push(`Step ${step++}: ${gi()}END WHILE`);
    } else if (c.kind === "if_start") {
      lines.push(`Step ${step++}: ${gi()}IF (${c.text}) THEN`);
      ind.push("  ");
    } else if (c.kind === "if_else") {
      ind.pop();
      lines.push(`Step ${step++}: ${gi()}ELSE`);
      ind.push("  ");
    } else if (c.kind === "if_end") {
      ind.pop();
      lines.push(`Step ${step++}: ${gi()}END IF`);
    }
  }
  lines.push(`Step ${step++}: END`);
  return lines.join("\n");
}

function genC(nodes, edges, lang) {
  const nodeMap = new Map(nodes.map(n => [n.id, n]));
  const adj = buildAdj(nodes, edges);
  const start = nodes.find(n => n.type === "start");
  if (!start) return `// ERROR: No START node found.`;

  const vars = extractVars(nodes);
  const lines = [];
  const stack = [0];
  const gi = () => " ".repeat(stack[stack.length - 1]);

  if (lang === "c") {
    lines.push("#include <stdio.h>", "#include <string.h>", "", "int main() {");
  } else {
    lines.push("#include <iostream>", "#include <string>", "using namespace std;", "", "int main() {");
  }
  stack.push(4);

  if (vars.length > 0) {
    for (const v of vars) {
      const isStr = nodes.some(n =>
        n.label.includes(v) &&
        /string|name|text|word/i.test(n.label)
      );
      if (isStr) {
        lines.push(lang === "c" ? `${gi()}char ${v}[256];` : `${gi()}string ${v};`);
      } else {
        lines.push(`${gi()}int ${v} = 0;`);
      }
    }
    lines.push("");
  }

  for (const c of traverse(start.id, nodeMap, adj)) {
    if (c.kind === "line") {
      const t = c.text ?? "";
      if (t.startsWith("INPUT: ")) {
        const vs = inputVars(t.slice(7));
        for (const v of vs) {
          if (lang === "c") {
            lines.push(`${gi()}printf("Enter ${v}: ");`, `${gi()}scanf("%d", &${v});`);
          } else {
            lines.push(`${gi()}cout << "Enter ${v}: ";`, `${gi()}cin >> ${v};`);
          }
        }
        lines.push("");
      } else if (t.startsWith("OUTPUT: ")) {
        const out = t.slice(8);
        const clean = out.replace(/print|output|display/gi, "").trim();
        const hasVars = /[a-zA-Z_]/.test(clean) && !clean.startsWith('"');
        if (lang === "c") {
          lines.push(`${gi()}printf(${outToC(out)});`, "");
        } else {
          lines.push(hasVars ? `${gi()}cout << "Result: " << ${clean} << endl;` : `${gi()}cout << "${clean}" << endl;`, "");
        }
      } else if (t.startsWith("PROCESS: ")) {
        const parts = t.slice(9).split(/[,;]+/).map(s => s.trim()).filter(Boolean);
        for (const p of parts) lines.push(`${gi()}${p};`);
        lines.push("");
      }
    } else if (c.kind === "while_start") {
      lines.push(`${gi()}while (${condToCode(c.text ?? "")}) {`);
      stack.push(stack[stack.length - 1] + 4);
    } else if (c.kind === "while_end") {
      stack.pop();
      lines.push(`${gi()}}`, "");
    } else if (c.kind === "if_start") {
      lines.push(`${gi()}if (${condToCode(c.text ?? "")}) {`);
      stack.push(stack[stack.length - 1] + 4);
    } else if (c.kind === "if_else") {
      stack.pop();
      lines.push(`${gi()}} else {`);
      stack.push(stack[stack.length - 1] + 4);
    } else if (c.kind === "if_end") {
      stack.pop();
      lines.push(`${gi()}}`, "");
    }
  }

  lines.push(`${gi()}return 0;`, "}");
  return lines.join("\n");
}

// ─── Routes ───────────────────────────────────────────────────────────────────

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

app.post("/api/generate", (req, res) => {
  const { nodes, edges } = req.body;
  if (!nodes || nodes.length === 0)
    return res.status(400).json({ error: "No nodes provided." });
  try {
    res.json({
      algorithm: genAlgorithm(nodes, edges ?? []),
      cCode: genC(nodes, edges ?? [], "c"),
      cppCode: genC(nodes, edges ?? [], "cpp"),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Code generation failed." });
  }
});

app.listen(3001, () => console.log("Backend running at http://localhost:3001"));