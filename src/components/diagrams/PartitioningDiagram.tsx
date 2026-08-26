import { useState } from "react";
import { Node } from "./primitives/Node";
import { Arrow } from "./primitives/Arrow";

type Mode = "keyed" | "roundRobin";

const MESSAGES = ["user-42", "user-7", "user-42", "user-3", "user-42", "user-9"];
const PARTITION_COUNT = 3;

function hashKey(key: string): number {
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return h % PARTITION_COUNT;
}

const msgY = (i: number) => 12 + i * 30;
const partY = (p: number) => 12 + p * 56;

export default function PartitioningDiagram() {
  const [mode, setMode] = useState<Mode>("keyed");

  const assignments = MESSAGES.map((key, i) => ({
    key,
    partition: mode === "keyed" ? hashKey(key) : i % PARTITION_COUNT,
  }));

  const counts = Array.from({ length: PARTITION_COUNT }, (_, p) =>
    assignments.filter((a) => a.partition === p).length,
  );

  return (
    <div>
      <div className="diagram-toggle-group" role="tablist" aria-label="Partitioning strategy">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "keyed"}
          className={`diagram-toggle${mode === "keyed" ? " diagram-toggle--active" : ""}`}
          onClick={() => setMode("keyed")}
        >
          By Key
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "roundRobin"}
          className={`diagram-toggle${mode === "roundRobin" ? " diagram-toggle--active" : ""}`}
          onClick={() => setMode("roundRobin")}
        >
          Round Robin
        </button>
      </div>

      <svg
        viewBox="0 0 560 190"
        width="100%"
        role="img"
        aria-label={`${mode === "keyed" ? "Key-based" : "Round-robin"} partition assignment`}
      >
        {MESSAGES.map((key, i) => (
          <Node key={i} x={0} y={msgY(i)} width={140} height={24} label={key} />
        ))}
        {assignments.map((a, i) => (
          <Arrow
            key={i}
            x1={140}
            y1={msgY(i) + 12}
            x2={380}
            y2={partY(a.partition) + 20}
            state={counts[a.partition] > 2 ? "warning" : "healthy"}
          />
        ))}
        {Array.from({ length: PARTITION_COUNT }).map((_, p) => (
          <Node
            key={p}
            x={380}
            y={partY(p)}
            width={150}
            height={40}
            label={`Partition ${p}`}
            sublabel={counts[p] > 2 ? `${counts[p]} msgs — hot` : `${counts[p]} msg${counts[p] === 1 ? "" : "s"}`}
            state={counts[p] > 2 ? "warning" : counts[p] > 0 ? "healthy" : "neutral"}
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
        {mode === "keyed"
          ? "Every message keyed \"user-42\" hashes to the same partition — a consumer reading that partition always sees this user's events in order. But if one key is far more active than the others (a power user, a viral post), its partition becomes a hotspot that adding more partitions can't fix."
          : "Without a key (or with an explicit round-robin partitioner), Kafka spreads messages evenly across partitions — no hotspot. The cost: messages about the same logical entity can now land on different partitions, and Kafka only guarantees order within one partition, so per-entity ordering is lost."}
      </p>
    </div>
  );
}
