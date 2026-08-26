import { useState } from "react";
import { Timeline, type TimelineEvent } from "./primitives/Timeline";

type Mode = "atMostOnce" | "atLeastOnce" | "exactlyOnce";

const EVENTS: Record<Mode, TimelineEvent[]> = {
  atMostOnce: [
    { t: 0, label: "poll message", state: "neutral" },
    { t: 0.3, label: "commit offset", state: "warning" },
    { t: 0.6, label: "crash before processing", state: "warning" },
    { t: 0.95, label: "message lost", state: "warning" },
  ],
  atLeastOnce: [
    { t: 0, label: "poll message", state: "neutral" },
    { t: 0.3, label: "process message", state: "healthy" },
    { t: 0.6, label: "crash before commit", state: "warning" },
    { t: 0.95, label: "reprocessed on restart", state: "warning" },
  ],
  exactlyOnce: [
    { t: 0, label: "poll message", state: "neutral" },
    { t: 0.35, label: "process + produce output", state: "healthy" },
    { t: 0.68, label: "commit offset + output, atomically", state: "healthy" },
    { t: 0.97, label: "no loss, no duplicates", state: "healthy" },
  ],
};

const LABELS: Record<Mode, string> = {
  atMostOnce: "At-Most-Once",
  atLeastOnce: "At-Least-Once",
  exactlyOnce: "Exactly-Once",
};

const DESCRIPTIONS: Record<Mode, string> = {
  atMostOnce:
    "Commit the offset before processing. Fast, but a crash between the commit and the actual processing silently drops the message — Kafka already believes it was handled, so it's never redelivered.",
  atLeastOnce:
    "Process the message, then commit the offset. A crash between the two means the message is redelivered and reprocessed after restart — safe from loss, but the consumer (or whatever it writes to) must tolerate duplicates.",
  exactlyOnce:
    "Kafka's transactional API commits the consumer offset and any produced output in one atomic transaction, and an idempotent producer dedupes retried sends — closing the gap where a crash could cause a loss or a duplicate.",
};

export default function DeliverySemanticsDiagram() {
  const [mode, setMode] = useState<Mode>("atLeastOnce");

  return (
    <div>
      <div className="diagram-toggle-group" role="tablist" aria-label="Delivery semantics">
        {(Object.keys(LABELS) as Mode[]).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            className={`diagram-toggle${mode === m ? " diagram-toggle--active" : ""}`}
            onClick={() => setMode(m)}
          >
            {LABELS[m]}
          </button>
        ))}
      </div>

      <svg
        viewBox="0 0 520 90"
        width="100%"
        role="img"
        aria-label={`${LABELS[mode]} delivery timeline`}
      >
        <Timeline width={500} y={50} events={EVENTS[mode]} axisLabel="time →" />
      </svg>

      <p
        style={{
          fontFamily: "var(--font-sans)",
          fontSize: "var(--text-sm)",
          color: "var(--diagram-text-muted)",
          margin: "8px 0 0",
        }}
      >
        {DESCRIPTIONS[mode]}
      </p>
    </div>
  );
}
