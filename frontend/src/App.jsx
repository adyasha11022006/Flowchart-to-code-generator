import { useState, useCallback } from "react";
import { useNodesState, useEdgesState } from "reactflow";
import Palette from "./components/Palette";
import FlowCanvas from "./components/Canvas";
import CodeOutput from "./components/CodeOutput";

export default function App() {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [generatedCode, setGeneratedCode] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleClear = () => { setNodes([]); setEdges([]); setGeneratedCode(null); };

  const handleAutoLayout = useCallback(() => {
    setNodes(ns => ns.map((n, i) => ({ ...n, position: { x: 300, y: i * 150 + 80 } })));
  }, [setNodes]);

  const handleGenerate = async () => {
    if (nodes.length === 0) return alert("Add nodes first!");
    setIsGenerating(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nodes: nodes.map(n => ({ id: n.id, type: n.data.nodeType, label: n.data.label, x: n.position.x, y: n.position.y })),
          edges: edges.map(e => ({ id: e.id, source: e.source, target: e.target, label: e.label ?? null })),
        }),
      });
      const data = await res.json();
      if (data.error) alert("Error: " + data.error);
      else setGeneratedCode(data);
    } catch (e) {
      alert("Could not reach backend. Make sure it is running on port 3001.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="app">
      <Palette nodeCount={nodes.length} onClear={handleClear} onAutoLayout={handleAutoLayout} />
      <FlowCanvas nodes={nodes} edges={edges} setNodes={setNodes} setEdges={setEdges}
        onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} />
      <CodeOutput generatedCode={generatedCode} isGenerating={isGenerating} onGenerate={handleGenerate} nodeCount={nodes.length} />
    </div>
  );
}