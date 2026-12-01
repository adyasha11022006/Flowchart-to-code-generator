import { memo, useState } from "react";
import { Handle, Position } from "reactflow";

const hs = { width: 10, height: 10, background: "#4a5568", border: "2px solid #718096" };

function BaseNode({
  id,
  data,
  isConnectable,
  shapeClass,
  borderColor,
  backgroundColor,
  children
}) {
  const [editing, setEditing] = useState(false);
  const [label, setLabel] = useState(data.label);

  const commit = () => { setEditing(false); if (data.onChange) data.onChange(id, label); };

  return (
    <div
      onDoubleClick={() => setEditing(true)}
      style={{
  border: `2px solid ${borderColor}`,
  background: backgroundColor,
  color: "#191a1c",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  minWidth: 120,
  minHeight: 48,
  fontSize: 12,
  fontWeight: 500,
  position: "relative",
  cursor: "default",
  boxShadow: "0 2px 8px rgba(0,0,0, 0.008)"
}}
      className={shapeClass}
    >
      <Handle type="target" position={Position.Top} isConnectable={isConnectable} style={hs} />

      <div
  style={{
    padding: "6px 12px",
    textAlign: "center",
    color: "#111827",   // black text
    fontWeight: 500
  }}
>
        {editing ? (
          <input autoFocus value={label}
            onChange={e => setLabel(e.target.value)}
            onBlur={commit}
            onKeyDown={e => e.key === "Enter" && commit()}
            style={{
  background: "transparent",
  border: "none",
  outline: "none",
  color: "#111827",
  fontSize: 12,
  textAlign: "center",
  width: "100%"
}}
          />
        ) : data.label}
      </div>

      {data.nodeType === "decision" ? (
        <>
          <Handle type="source" position={Position.Bottom} id="yes" isConnectable={isConnectable} style={hs} />
          <span style={{ position:"absolute", bottom:-18, left:"50%", transform:"translateX(-50%) rotate(-45deg)",
                         fontSize:9, color:"#68d391" }}>Yes</span>
          <Handle type="source" position={Position.Right} id="no" isConnectable={isConnectable} style={hs} />
          <span style={{ position:"absolute", right:-20, top:"50%", transform:"translateY(-50%) rotate(-45deg)",
                         fontSize:9, color:"#fc8181" }}>No</span>
        </>
      ) : (
        <Handle type="source" position={Position.Bottom} isConnectable={isConnectable} style={hs} />
      )}
      {children}
    </div>
  );
}

export const StartNode = memo(p => (
  <BaseNode
    {...p}
    shapeClass="pill"
    borderColor="#4ADE80"
    backgroundColor="#DCFCE7"
  />
));

export const EndNode = memo(p => (
  <BaseNode
    {...p}
    shapeClass="pill"
    borderColor="#F87171"
    backgroundColor="#FEE2E2"
  />
));

export const ProcessNode = memo(p => (
  <BaseNode
    {...p}
    shapeClass="rect"
    borderColor="#60A5FA"
    backgroundColor="#DBEAFE"
  />
));

export const InputNode = memo(p => (
  <BaseNode
    {...p}
    shapeClass="parallelogram-in"
    borderColor="#A78BFA"
    backgroundColor="#EDE9FE"
  />
));

export const OutputNode = memo(p => (
  <BaseNode
    {...p}
    shapeClass="parallelogram-out"
    borderColor="#4FD1C5"
    backgroundColor="#CCFBF1"
  />
));

export const DecisionNode = memo(p => (
  <BaseNode {...p} borderColor="#f59e0b" backgroundColor="#fef3c7"
    shapeClass="diamond"
    style={{ width: 100, height: 100, transform: "rotate(45deg)" }}
  />
));

export const nodeTypes = {
  start: StartNode, end: EndNode, process: ProcessNode,
  decision: DecisionNode, input: InputNode, output: OutputNode,
};