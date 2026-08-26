import { useState } from "react";
import { Node } from "./primitives/Node";
import { Arrow } from "./primitives/Arrow";

type Mode = "one" | "three";

const PARTITIONS = [0, 1, 2];

const partY = (i: number) => 12 + i * 60;
const consumerY = (i: number) => 12 + i * 60;

export default function ProducerConsumerDiagram() {
  const [mode, setMode] = useState<Mode>("one");
  const consumerCount = mode === "one" ? 1 : 3;
  const assignment = (p: number) => (mode === "one" ? 0 : p);

  return (
    <div>
      <div className="diagram-toggle-group" role="tablist" aria-label="Consumer group size">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "one"}
          className={`diagram-toggle${mode === "one" ? " diagram-toggle--active" : ""}`}
          onClick={() => setMode("one")}
        >
          1 Consumer
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "three"}
          className={`diagram-toggle${mode === "three" ? " diagram-toggle--active" : ""}`}
          onClick={() => setMode("three")}
        >
          3 Consumers
        </button>
      </div>

      <svg
        viewBox="0 0 560 200"
        width="100%"
        role="img"
        aria-label={`A consumer group with ${consumerCount} consumer${consumerCount === 1 ? "" : "s"}`}
      >
        <Node x={0} y={80} width={110} height={40} label="Producer" />
        {PARTITIONS.map((p, i) => (
          <Arrow key={`in-${p}`} x1={110} y1={100} x2={230} y2={partY(i) + 20} />
        ))}
        {PARTITIONS.map((p, i) => (
          <Node key={p} x={230} y={partY(i)} width={110} height={40} label={`Partition ${p}`} />
        ))}
        {PARTITIONS.map((p, i) => (
          <Arrow
            key={`out-${p}`}
            x1={340}
            y1={partY(i) + 20}
            x2={450}
            y2={consumerY(assignment(p)) + 20}
            state={mode === "one" ? "warning" : "healthy"}
          />
        ))}
        {Array.from({ length: consumerCount }).map((_, i) => (
          <Node
            key={i}
            x={450}
            y={consumerY(i)}
            width={110}
            height={40}
            label={`Consumer ${i}`}
            state={mode === "one" ? "warning" : "healthy"}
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
        {mode === "one"
          ? "One consumer in the group is assigned all three partitions — it reads every message, but it's a single-threaded bottleneck that can't process faster than reading one partition's worth of work at a time."
          : "With three consumers in the same group, each is assigned exactly one partition — a partition is Kafka's unit of parallelism. Add a fourth consumer to this group and it sits idle: you can never have more active consumers than partitions."}
      </p>
    </div>
  );
}
