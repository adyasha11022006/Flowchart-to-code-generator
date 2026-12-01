import { useCallback, useRef, useState } from "react";
import ReactFlow, {
  Background, Controls, MiniMap,
  addEdge, MarkerType
} from "reactflow";
import "reactflow/dist/style.css";
import { nodeTypes } from "./CustomNodes";

export default function FlowCanvas({ nodes, edges, setNodes, setEdges, onNodesChange, onEdgesChange }) {
  const wrapper = useRef(null);
  const [rfInstance, setRfInstance] = useState(null);

  const updateLabel = useCallback((id, label) => {
    setNodes(ns => ns.map(n => n.id === id ? { ...n, data: { ...n.data, label } } : n));
  }, [setNodes]);

  const onConnect = useCallback((params) => {
    const label = params.sourceHandle === "yes" ? "Yes" : params.sourceHandle === "no" ? "No" : "";
    setEdges(eds => addEdge({
      ...params, type: "smoothstep", label,
      markerEnd: { type: MarkerType.ArrowClosed, color: "#718096" },
      style: { stroke: "#718096", strokeWidth: 2 },
      labelStyle: { fill: "#a0aec0", fontSize: 11, fontWeight: 600 },
      labelBgStyle: { fill: "#1e2433" }
    }, eds));
  }, [setEdges]);

  const onDragOver = useCallback(e => { e.preventDefault(); e.dataTransfer.dropEffect = "move"; }, []);

  const onDrop = useCallback(e => {
    e.preventDefault();
    if (!rfInstance || !wrapper.current) return;
    const type  = e.dataTransfer.getData("application/reactflow");
    const label = e.dataTransfer.getData("application/reactflow-label");
    if (!type) return;
    const rect = wrapper.current.getBoundingClientRect();
    const position = rfInstance.project({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    setNodes(ns => ns.concat({
      id: `n_${Date.now()}`, type, position,
      data: { label, nodeType: type, onChange: updateLabel }
    }));
  }, [rfInstance, setNodes, updateLabel]);

  return (
    <div className="canvas-wrap">
      <div className="canvas-header">
        <span style={{ width:8, height:8, borderRadius:"50%", background:"#3182ce", display:"inline-block", marginRight:8 }}></span>
        Flowchart to Code Converter
      </div>
      <div className="canvas-body" ref={wrapper}>
        {nodes.length === 0 && (
          <div className="empty-msg">
            <h3>Empty Canvas</h3>
            <p>Drag nodes from the left panel to start building.</p>
          </div>
        )}
        <ReactFlow
          nodes={nodes} edges={edges}
          onNodesChange={onNodesChange} onEdgesChange={onEdgesChange}
          onConnect={onConnect} onInit={setRfInstance}
          onDrop={onDrop} onDragOver={onDragOver}
          nodeTypes={nodeTypes} fitView
          proOptions={{ hideAttribution: true }}
          style={{ background: "#FAF9F6" }}
          deleteKeyCode="Delete"
        >
          <Background color="#E5E7EB" gap={20} />
          <Controls />
          <MiniMap nodeColor={n => ({ start:"#48bb78", end:"#fc8181", process:"#63b3ed", decision:"#f6ad55", input:"#b794f4", output:"#4fd1c5" })[n.type] || "#666"}
            style={{ background:"#ffffff", border:"1px solid #2d3748" }}
          />
        </ReactFlow>
      </div>
    </div>
  );
}


