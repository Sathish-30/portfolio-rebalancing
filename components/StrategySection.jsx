import React from "react";
import { STRATEGIES } from "../utils/constants";

export default function StrategySection({ stratId, setStratId, customAlloc, setCustomAlloc, customTotal, trigger, setTrigger, threshold, setThreshold }) {
  return (
    <>
      <div className="panel">
        <div className="ph">Choose a Groww rebalancing strategy</div>
        <div className="strat-grid">
          {STRATEGIES.map((strategy) => (
            <div key={strategy.id} className={`strat-card${stratId === strategy.id ? " selected" : ""}`} onClick={() => setStratId(strategy.id)}>
              {stratId === strategy.id && <span className="check-mark">✓</span>}
              <div className="strat-name">{strategy.name}</div>
              <div className="strat-desc">{strategy.desc}</div>
              <div className="strat-pips">
                {strategy.pips.map((pip, index) => (
                  <span key={index} className={`strat-pip ${index === 0 ? "pip-eq" : index === 1 ? "pip-dt" : index === 2 ? "pip-hg" : "pip-gold"}`}>{pip}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
        {stratId === "custom" && (
          <div className="custom-strat">
            {[ ["eq", "Equity %"], ["dt", "Debt %"], ["hg", "Hedge %"], ["gold", "Gold %"] ].map(([key, label]) => (
              <div key={key} className="custom-row">
                <label>{label}</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="1"
                  value={customAlloc[key]}
                  onChange={(e) => setCustomAlloc((prev) => ({ ...prev, [key]: Number(e.target.value) }))}
                />
              </div>
            ))}
            <div className="custom-total" style={{ color: Math.abs(customTotal - 100) < 0.01 ? "#b8f5a0" : "#f5d68a" }}>
              Total: {customTotal}% {Math.abs(customTotal - 100) < 0.01 ? "✓" : "— must equal 100%"}
            </div>
          </div>
        )}
      </div>

      <div className="panel">
        <div className="ph">Rebalance trigger</div>
        <div className="trigger-row">
          {[["threshold", "Threshold"], ["calendar", "Annual"], ["both", "Hybrid"]].map(([id, label]) => (
            <button key={id} className={`trigger-btn${trigger === id ? " active" : ""}`} onClick={() => setTrigger(id)}>{label}</button>
          ))}
        </div>
        <div className="threshold-lbl">
          {trigger === "threshold" && <><b>Threshold-based:</b> Rebalance when drift exceeds {threshold}%.</>}
          {trigger === "calendar" && <><b>Calendar-based:</b> Review yearly, no automatic drift rule.</>}
          {trigger === "both" && <><b>Hybrid:</b> Annual review plus threshold drift of {threshold}%.</>}
        </div>
        {(trigger === "threshold" || trigger === "both") && (
          <div style={{ display: "flex", alignItems: "center", gap: ".75rem", padding: ".65rem 1rem", borderTop: "1px solid #1e2420", fontSize: ".72rem", color: "#4a5248" }}>
            Drift threshold:
            <input type="range" min="1" max="15" step="1" value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} style={{ flex: 1, accentColor: "#b8f5a0" }} />
            <span style={{ color: "#b8f5a0", minWidth: 28, textAlign: "right", fontWeight: 500 }}>{threshold}%</span>
          </div>
        )}
      </div>
    </>
  );
}
