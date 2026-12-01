import { useState } from "react";

const TABS = [
  { key: "algorithm", label: "Algorithm" },
  { key: "cCode",     label: "C Code" },
  { key: "cppCode",   label: "C++ Code" },
];

export default function CodeOutput({ generatedCode, isGenerating, onGenerate, nodeCount }) {
  const [tab, setTab] = useState("algorithm");

  const copy = (text) => {
    navigator.clipboard.writeText(text);
    alert("Copied to clipboard!");
  };

  return (
    <div className="code-panel">
      <div className="code-header">
        <h2>Generated Code</h2>
        <button
          className="generate-btn"
          onClick={onGenerate}
          disabled={isGenerating || nodeCount === 0}
        >
          {isGenerating ? "Generating..." : "Generate Code"}
        </button>
      </div>

      {!generatedCode && !isGenerating ? (
        <div className="empty-code">
          Build a flowchart and click Generate Code to see output here.
        </div>
      ) : (
        <>
          <div className="tabs">
            {TABS.map((t) => (
              <button
                key={t.key}
                className={`tab ${tab === t.key ? "active" : ""}`}
                onClick={() => setTab(t.key)}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="code-body">
            <button
              className="copy-btn"
              onClick={() => copy(generatedCode?.[tab] ?? "")}
            >
              Copy
            </button>
            <pre>{generatedCode?.[tab] ?? "Generating..."}</pre>
          </div>
        </>
      )}
    </div>
  );
}