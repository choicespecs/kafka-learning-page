import { useState } from "react";
import { Node } from "./primitives/Node";
import { Arrow } from "./primitives/Arrow";

type Mode = "direct" | "kafka";

const PRODUCERS = ["Orders", "Payments", "Inventory"];
const CONSUMERS = ["Analytics", "Search", "Notifications"];

const prodY = (i: number) => 12 + i * 56;
const consY = (i: number) => 12 + i * 56;

export default function DecouplingDiagram() {
  const [mode, setMode] = useState<Mode>("kafka");

  return (
    <div>
      <div className="diagram-toggle-group" role="tablist" aria-label="Integration style">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "direct"}
          className={`diagram-toggle${mode === "direct" ? " diagram-toggle--active" : ""}`}
          onClick={() => setMode("direct")}
        >
          Point-to-Point
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "kafka"}
          className={`diagram-toggle${mode === "kafka" ? " diagram-toggle--active" : ""}`}
          onClick={() => setMode("kafka")}
        >
          Through Kafka
        </button>
      </div>

      <svg
        viewBox="0 0 560 200"
        width="100%"
        role="img"
        aria-label={mode === "direct" ? "Services integrated point-to-point" : "Services decoupled through Kafka"}
      >
        {PRODUCERS.map((p, i) => (
          <Node key={p} x={0} y={prodY(i)} width={110} height={36} label={p} />
        ))}

        {mode === "direct"
          ? PRODUCERS.flatMap((_, pi) =>
              CONSUMERS.map((_, ci) => (
                <Arrow
                  key={`${pi}-${ci}`}
                  x1={110}
                  y1={prodY(pi) + 18}
                  x2={450}
                  y2={consY(ci) + 18}
                  state="warning"
                />
              )),
            )
          : (
              <>
                {PRODUCERS.map((_, i) => (
                  <Arrow key={`in-${i}`} x1={110} y1={prodY(i) + 18} x2={225} y2={96} state="healthy" />
                ))}
                <Node x={225} y={76} width={110} height={40} label="Kafka" />
                {CONSUMERS.map((_, i) => (
                  <Arrow key={`out-${i}`} x1={335} y1={96} x2={450} y2={consY(i) + 18} state="healthy" />
                ))}
              </>
            )}

        {CONSUMERS.map((c, i) => (
          <Node key={c} x={450} y={consY(i)} width={110} height={36} label={c} />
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
        {mode === "direct"
          ? "Every producing service has to know about, connect to, and handle backpressure from every consuming service directly — 3 producers × 3 consumers means 9 point-to-point integrations, and adding one more consumer means changing every producer."
          : "Producers publish once, to Kafka. Consumers subscribe independently, at their own pace, without the producer knowing or caring who — or how many — are reading. Adding a fourth consumer means zero changes to any producer."}
      </p>
    </div>
  );
}
