import { useState } from "react";
import { InfoPanel } from "./primitives/InfoPanel";

const PARTITIONS = [
  { id: 0, count: 6 },
  { id: 1, count: 4 },
  { id: 2, count: 7 },
];

const BOX = 40;
const GAP = 6;
const ROW_H = 62;

export default function LogDiagram() {
  const [selected, setSelected] = useState<{ p: number; o: number } | null>(null);

  return (
    <div>
      <svg
        viewBox="0 0 560 200"
        width="100%"
        role="img"
        aria-label="A Kafka topic split into three partitions, each an append-only log"
      >
        {PARTITIONS.map((part, pi) => (
          <g key={part.id} transform={`translate(0, ${pi * ROW_H + 14})`}>
            <text
              x={0}
              y={-6}
              fill="var(--diagram-text-muted)"
              fontFamily="var(--font-mono)"
              fontSize="11"
            >
              Partition {part.id}
            </text>
            {Array.from({ length: part.count }).map((_, oi) => {
              const isSelected = selected?.p === part.id && selected?.o === oi;
              return (
                <g
                  key={oi}
                  transform={`translate(${oi * (BOX + GAP)}, 0)`}
                  onClick={() => setSelected({ p: part.id, o: oi })}
                  style={{ cursor: "pointer" }}
                >
                  <rect
                    width={BOX}
                    height={BOX}
                    rx={4}
                    fill="var(--diagram-surface)"
                    stroke={isSelected ? "var(--color-accent)" : "var(--diagram-border)"}
                    strokeWidth={isSelected ? 2 : 1}
                  />
                  <text
                    x={BOX / 2}
                    y={BOX / 2}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="var(--diagram-text)"
                    fontFamily="var(--font-mono)"
                    fontSize="11"
                  >
                    {oi}
                  </text>
                </g>
              );
            })}
            <text
              x={part.count * (BOX + GAP) + 8}
              y={BOX / 2}
              dominantBaseline="middle"
              fill="var(--diagram-text-muted)"
              fontFamily="var(--font-mono)"
              fontSize="10"
            >
              ← next write: {part.count}
            </text>
          </g>
        ))}
      </svg>

      <InfoPanel
        label={selected ? `Partition ${selected.p}, offset ${selected.o}` : null}
        content={
          selected
            ? "Immutable once written. This offset belongs to this message forever within this partition — even after older messages are eventually deleted by retention."
            : null
        }
        hint="Click a message to see its address in the log."
      />

      <p
        style={{
          fontFamily: "var(--font-sans)",
          fontSize: "var(--text-sm)",
          color: "var(--diagram-text-muted)",
          margin: "8px 0 0",
        }}
      >
        Each partition is its own append-only log with its own offset counter, growing
        independently. Kafka guarantees order <em>within</em> a partition only — there's no
        global ordering across partitions 0, 1, and 2 of the same topic.
      </p>
    </div>
  );
}
