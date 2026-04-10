import React from "react";
import { STRATEGIES } from "../utils/constants";

export default function StrategySection({ stratId, setStratId, customAlloc, setCustomAlloc, customTotal }) {
  return (
    <>
      <div className="panel">
        <div className="ph">Choose a rebalancing strategy</div>
        <div className="strat-grid">
          {STRATEGIES.map((strategy) => (
            <div key={strategy.id} className={`strat-card${stratId === strategy.id ? " selected" : ""}`} onClick={() => setStratId(strategy.id)}>
              {stratId === strategy.id && <span className="check-mark">✓</span>}
              <div className="strat-name">{strategy.name}</div>
              <div className="strat-desc">{strategy.desc}</div>
              <div className="strat-pips">
                {strategy.pips.map((pip, index) => (
                  <span key={index} className={`strat-pip ${index === 0 ? "pip-eq" : index === 1 ? "pip-dt" : "pip-gold"}`}>{pip}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
        {stratId === "custom" && (
          <div className="custom-strat">
            {[ ["eq", "Equity %"], ["dt", "Debt %"], ["gold", "Gold %"] ].map(([key, label]) => (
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
    </>
  );
}
