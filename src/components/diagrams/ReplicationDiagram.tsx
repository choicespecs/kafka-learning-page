import { useState } from "react";
import { Node } from "./primitives/Node";
import { Arrow } from "./primitives/Arrow";
import { Timeline, type TimelineEvent } from "./primitives/Timeline";

type Mode = "acks1" | "acksAll";

const EVENTS: Record<Mode, TimelineEvent[]> = {
  acks1: [
    { t: 0, label: "write to leader", state: "neutral" },
    { t: 0.2, label: "ack to producer", state: "healthy" },
    { t: 0.85, label: "replicated to ISR (late)", state: "warning" },
  ],
  acksAll: [
    { t: 0, label: "write to leader", state: "neutral" },
    { t: 0.55, label: "replicated to ISR", state: "healthy" },
    { t: 0.85, label: "ack to producer", state: "healthy" },
  ],
};

export default function ReplicationDiagram() {
  const [mode, setMode] = useState<Mode>("acksAll");
  const events = EVENTS[mode];

  return (
    <div>
      <div className="diagram-toggle-group" role="tablist" aria-label="Producer acks setting">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "acks1"}
          className={`diagram-toggle${mode === "acks1" ? " diagram-toggle--active" : ""}`}
          onClick={() => setMode("acks1")}
        >
          acks=1
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "acksAll"}
          className={`diagram-toggle${mode === "acksAll" ? " diagram-toggle--active" : ""}`}
          onClick={() => setMode("acksAll")}
        >
          acks=all
        </button>
      </div>

      <svg
        viewBox="0 0 520 190"
        width="100%"
        role="img"
        aria-label={`${mode === "acks1" ? "acks=1" : "acks=all"} replication timeline`}
      >
        <Node x={0} y={17} width={130} height={44} label="Leader" sublabel="Partition 0" />
        <Node x={310} y={0} width={130} height={40} label="Follower A" sublabel="in ISR" />
        <Node x={310} y={58} width={130} height={40} label="Follower B" sublabel="in ISR" />
        <Arrow
          x1={130}
          y1={35}
          x2={310}
          y2={20}
          state={mode === "acksAll" ? "healthy" : "warning"}
        />
        <Arrow
          x1={130}
          y1={45}
          x2={310}
          y2={78}
          state={mode === "acksAll" ? "healthy" : "warning"}
        />
        <Timeline width={490} y={140} events={events} axisLabel="time →" />
      </svg>

      <p
        style={{
          fontFamily: "var(--font-sans)",
          fontSize: "var(--text-sm)",
          color: "var(--diagram-text-muted)",
          margin: "8px 0 0",
        }}
      >
        {mode === "acks1"
          ? "The leader acks the producer the instant it writes locally, before any follower in the in-sync replica (ISR) set has the message. Fast — but if the leader crashes before replicating, that \"successful\" write is gone."
          : "The leader waits for every replica in the ISR to confirm before acking the producer. Slower, but the write survives a leader crash — as long as min.insync.replicas is set high enough that at least one follower is guaranteed to have it."}
      </p>
    </div>
  );
}
