import { useState } from "react";

type Mode = "retention" | "compaction";

const MESSAGES: { key: string; removedByCompaction: boolean }[] = [
  { key: "k1", removedByCompaction: true },
  { key: "k2", removedByCompaction: true },
  { key: "k3", removedByCompaction: false },
  { key: "k1", removedByCompaction: true },
  { key: "k2", removedByCompaction: false },
  { key: "k1", removedByCompaction: false },
];

const RETENTION_CUTOFF = 3;
const BOX = 62;
const GAP = 8;

export default function StorageDiagram() {
  const [mode, setMode] = useState<Mode>("compaction");

  return (
    <div>
      <div className="diagram-toggle-group" role="tablist" aria-label="Log cleanup policy">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "retention"}
          className={`diagram-toggle${mode === "retention" ? " diagram-toggle--active" : ""}`}
          onClick={() => setMode("retention")}
        >
          Retention
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "compaction"}
          className={`diagram-toggle${mode === "compaction" ? " diagram-toggle--active" : ""}`}
          onClick={() => setMode("compaction")}
        >
          Compaction
        </button>
      </div>

      <svg
        viewBox="0 0 560 130"
        width="100%"
        role="img"
        aria-label={`${mode === "retention" ? "Time/size-based retention" : "Log compaction"} on a partition`}
      >
        <text x={0} y={14} fill="var(--diagram-text-muted)" fontFamily="var(--font-sans)" fontSize="11">
          Partition 0, oldest → newest
        </text>
        {MESSAGES.map((m, i) => {
          const removed = mode === "compaction" ? m.removedByCompaction : i < RETENTION_CUTOFF;
          return (
            <g key={i} transform={`translate(${i * (BOX + GAP)}, 26)`}>
              <rect
                width={BOX}
                height={48}
                rx={4}
                fill="var(--diagram-surface)"
                stroke={removed ? "var(--diagram-border)" : "var(--diagram-state-healthy)"}
                strokeWidth={removed ? 1 : 1.5}
                opacity={removed ? 0.4 : 1}
              />
              <text
                x={BOX / 2}
                y={24}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="var(--diagram-text)"
                fontFamily="var(--font-mono)"
                fontSize="13"
                style={{ textDecoration: removed ? "line-through" : "none" }}
              >
                {m.key}
              </text>
            </g>
          );
        })}
        {mode === "retention" && (
          <line
            x1={RETENTION_CUTOFF * (BOX + GAP) - GAP / 2}
            y1={20}
            x2={RETENTION_CUTOFF * (BOX + GAP) - GAP / 2}
            y2={88}
            stroke="var(--diagram-state-warning)"
            strokeWidth={1.5}
            strokeDasharray="4 4"
          />
        )}
      </svg>

      <p
        style={{
          fontFamily: "var(--font-sans)",
          fontSize: "var(--text-sm)",
          color: "var(--diagram-text-muted)",
          margin: "8px 0 0",
        }}
      >
        {mode === "retention"
          ? "retention.ms (or retention.bytes) deletes whole segments once every message in them ages past the window — regardless of key. Everything to the left of the boundary is gone, duplicates and all."
          : "Log compaction walks the log and, for cleanup.policy=compact, keeps only the most recent message per key — k1 and k2 both had earlier values overwritten, but every key that still exists keeps its latest value forever, even without a time limit."}
      </p>
    </div>
  );
}
