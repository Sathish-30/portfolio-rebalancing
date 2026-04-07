import React from "react";
import { CAT_META } from "../utils/constants";
import { fmt, pct } from "../utils/format";

export default function AnalysisSection({
  totalValue,
  maxDrift,
  needsRebalance,
  stratName,
  threshold,
  newMoney,
  setNewMoney,
  hasSellEquity,
  catActualPct,
  catTargetPct,
  catTotals,
  catDrift,
  trades,
  holdings,
}) {
  return (
    <>
      <div className="stat-bar">
        <div className="stat"><div className="stat-lbl">Portfolio value</div><div className="stat-val green">{fmt(totalValue, true)}</div></div>
        <div className="stat"><div className="stat-lbl">Max drift</div><div className={`stat-val ${maxDrift > threshold ? "amber" : "green"}`}>{maxDrift.toFixed(1)}%</div></div>
        <div className="stat"><div className="stat-lbl">Rebalance needed</div><div className={`stat-val ${needsRebalance ? "amber" : "green"}`}>{needsRebalance ? "YES" : "NO"}</div></div>
        <div className="stat"><div className="stat-lbl">Strategy</div><div className="stat-val" style={{ fontSize: ".85rem", paddingTop: 4 }}>{stratName}</div></div>
      </div>

      <div className="panel">
        <div className="ph">New money to deploy</div>
        <div className="new-money-bar">
          <span>Cash / SIP amount (₹)</span>
          <input type="number" min="0" step="1000" value={newMoney} onChange={(e) => setNewMoney(e.target.value)} />
          <span style={{ fontSize: ".65rem", color: "#2e3530", marginLeft: "auto" }}>Use new money first to reduce selling.</span>
        </div>
      </div>

      {hasSellEquity && (
        <div className="panel" style={{ borderColor: "#2a2000" }}>
          <div className="tax-bar">
            <b>Tax alert:</b> A sell recommendation appears for Equity. Check GST if holdings are less than 12 months, and consider new SIP deployment before selling.
          </div>
        </div>
      )}

      <div className="panel">
        <div className="ph">Allocation vs target</div>
        <div className="alloc-section">
          {Object.keys(catTargetPct).map((cat) => {
            const target = catTargetPct[cat];
            const actual = catActualPct[cat];
            if (target === 0 && actual === 0) return null;
            const meta = CAT_META[cat];
            const drift = catDrift[cat];
            const overThreshold = Math.abs(drift) >= threshold;
            return (
              <div key={cat} className="alloc-row">
                <div className="alloc-meta">
                  <div style={{ display: "flex", alignItems: "center", gap: ".5rem" }}>
                    <span className="alloc-name">{meta.label}</span>
                    {overThreshold && <span style={{ fontSize: ".58rem", background: "#1a1000", color: "#f5d68a", padding: ".1rem .35rem", borderRadius: 2 }}>DRIFT</span>}
                  </div>
                  <div className="alloc-nums">
                    <span className="alloc-actual" style={{ color: overThreshold ? "#f5d68a" : meta.color }}>{actual.toFixed(1)}%</span>
                    <span>target {target}%</span>
                    <span className={drift > .3 ? "drift-up" : drift < -.3 ? "drift-dn" : "drift-ok"}>{pct(drift)}</span>
                  </div>
                </div>
                <div className="bar-track">
                  <div className="bar-actual" style={{ width: `${Math.min(actual, 100)}%`, background: meta.color, opacity: .7, transition: "width .4s" }} />
                  <div className="bar-target-tick" style={{ left: `${Math.min(target, 100)}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="panel">
        <div className="ph">Trade recommendations</div>
        {!needsRebalance && <div className="empty" style={{ color: "#70c870" }}>Portfolio is within threshold — no rebalance needed.</div>}
        {needsRebalance && (
          <>
            <div className="trade-col-hdr">
              {['Category', 'Action', 'Current', 'Target', 'Amount'].map((heading, index) => (
                <div key={index} className="col-label" style={{ fontSize: ".58rem", letterSpacing: ".1em", textTransform: "uppercase", color: "#2e3530", textAlign: index > 1 ? "right" : "left" }}>{heading}</div>
              ))}
            </div>
            {trades.map((trade) => {
              const meta = CAT_META[trade.cat];
              const actionClass = trade.action === 'buy' ? 'pos' : trade.action === 'sell' ? 'neg' : 'muted';
              return (
                <div key={trade.cat} className={`trade-row ${trade.action}`}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                    <span className={`cat-pill ${meta.pill}`}>{meta.label}</span>
                  </div>
                  <div>
                    <span className={`act-badge ${trade.action === 'buy' ? 'act-buy' : trade.action === 'sell' ? 'act-sell' : 'act-hold'}`}>{trade.action}</span>
                  </div>
                  <div className="num muted">{catActualPct[trade.cat].toFixed(1)}%</div>
                  <div className="num muted">{catTargetPct[trade.cat].toFixed(1)}%</div>
                  <div className={`num ${actionClass}`}>{trade.action !== 'hold' ? `${trade.diff > 0 ? '+' : ''}${fmt(trade.diff)}` : 'balanced'}</div>
                </div>
              );
            })}
            <div className="disclaimer">
              This view is Groww-specific and shows category-level guidance only. Always verify fund-level actions before transacting.
            </div>
          </>
        )}
      </div>

      {needsRebalance && (
        <div className="panel">
          <div className="ph">Fund-level hints</div>
          <div className="tbl-wrap">
            <table>
              <thead>
                <tr>
                  <th>Fund</th>
                  <th>Category</th>
                  <th className="r">Value</th>
                  <th className="r">Weight</th>
                  <th className="r">Suggested</th>
                </tr>
              </thead>
              <tbody>
                {trades.flatMap((trade) => {
                  const categoryHoldings = holdings.filter((h) => h.cat === trade.cat);
                  const catValue = categoryHoldings.reduce((sum, h) => sum + h.value, 0) || 1;
                  return categoryHoldings.map((holding) => ({
                    ...holding,
                    action: trade.action,
                    weightInCat: holding.value / catValue * 100,
                  }));
                }).sort((a, b) => b.value - a.value).map((holding) => (
                  <tr key={`${holding.id}-${holding.action}`}>
                    <td><div className="f-name" title={holding.name}>{holding.name}</div></td>
                    <td><span className={`cat-pill ${CAT_META[holding.cat].pill}`}>{CAT_META[holding.cat].label}</span></td>
                    <td className="num">{fmt(holding.value)}</td>
                    <td className="num muted">{holding.weightInCat.toFixed(1)}%</td>
                    <td><span className={`act-badge ${holding.action === 'sell' ? 'act-sell' : 'act-buy'}`}>{holding.action === 'sell' ? 'Consider redeeming' : 'Top up via SIP'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}
