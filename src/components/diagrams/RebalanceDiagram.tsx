import { useState } from "react";
import { Node } from "./primitives/Node";
import { Arrow } from "./primitives/Arrow";

type Mode = "stable" | "rebalanced";

const PARTITIONS = [0, 1, 2, 3];

// Owning consumer index per partition, by mode.
const OWNER: Record<Mode, number[]> = {
  stable: [0, 0, 1, 1],
  rebalanced: [0, 0, 1, 2],
};

const partY = (i: number) => 12 + i * 42;
const consumerY = (i: number) => 12 + i * 56;

export default function RebalanceDiagram() {
  const [mode, setMode] = useState<Mode>("stable");
  const owners = OWNER[mode];
  const consumerCount = mode === "stable" ? 2 : 3;

  return (
    <div>
      <div className="diagram-toggle-group" role="tablist" aria-label="Consumer group membership">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "stable"}
          className={`diagram-toggle${mode === "stable" ? " diagram-toggle--active" : ""}`}
          onClick={() => setMode("stable")}
        >
          Stable (2 consumers)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "rebalanced"}
          className={`diagram-toggle${mode === "rebalanced" ? " diagram-toggle--active" : ""}`}
          onClick={() => setMode("rebalanced")}
        >
          Consumer 2 Joins
        </button>
      </div>

      <svg
        viewBox="0 0 480 200"
        width="100%"
        role="img"
        aria-label={mode === "stable" ? "Stable partition assignment" : "Partition assignment after rebalance"}
      >
        {PARTITIONS.map((p, i) => (
          <Node key={p} x={0} y={partY(i)} width={110} height={34} label={`Partition ${p}`} />
        ))}
        {PARTITIONS.map((p, i) => (
          <Arrow
            key={p}
            x1={110}
            y1={partY(i) + 17}
            x2={330}
            y2={consumerY(owners[i]) + 20}
            state={mode === "rebalanced" && owners[i] === 2 ? "warning" : "healthy"}
          />
        ))}
        {Array.from({ length: consumerCount }).map((_, i) => (
          <Node
            key={i}
            x={330}
            y={consumerY(i)}
            width={110}
            height={40}
            label={`Consumer ${i}`}
            state={mode === "rebalanced" && i === 2 ? "warning" : "healthy"}
          />
        ))}
      </svg>

      <p
        style={{
          fontFamily: "var(--font-sans)",
          fontSize: "var(--text-sm)",
          color: "var(--diagram-text-muted)",
          margin: "8px 0 0",
        }}
      >
        {mode === "stable"
          ? "Two consumers evenly split four partitions. This assignment is stable — it won't change until group membership changes."
          : "A third consumer joins the group. Under a sticky assignor, only partition 3 moves — Consumer 0 and Consumer 1 keep what they already had. A naive eager assignor instead revokes every partition from every consumer and reassigns from scratch, stalling the whole group for the duration."}
      </p>
    </div>
  );
}
