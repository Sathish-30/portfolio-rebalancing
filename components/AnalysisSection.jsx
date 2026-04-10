import React from "react";
import { CAT_META } from "../utils/constants";
import { fmt, pct } from "../utils/format";

export default function AnalysisSection({
  totalValue,
  maxDrift,
  needsRebalance,
  stratName,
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
      {/* ── Stat bar ── */}
      <div className="stat-bar">
        <div className="stat">
          <div className="stat-lbl">Portfolio value</div>
          <div className="stat-val green">{fmt(totalValue, true)}</div>
        </div>
        <div className="stat">
          <div className="stat-lbl">Max drift</div>
          <div className={`stat-val ${maxDrift > 1 ? "amber" : "green"}`}>{maxDrift.toFixed(1)}%</div>
        </div>
        <div className="stat">
          <div className="stat-lbl">Rebalance needed</div>
          <div className={`stat-val ${needsRebalance ? "amber" : "green"}`}>{needsRebalance ? "YES" : "NO"}</div>
        </div>
        <div className="stat">
          <div className="stat-lbl">Strategy</div>
          <div className="stat-val" style={{ fontSize: ".85rem", paddingTop: 4 }}>{stratName}</div>
        </div>
      </div>

      {/* ── New money ── */}
      <div className="panel">
        <div className="ph">New money to deploy</div>
        <div className="new-money-bar">
          <span>Cash / SIP amount (₹)</span>
          <input type="number" min="0" step="1000" value={newMoney} onChange={(e) => setNewMoney(e.target.value)} />
          <span style={{ fontSize: ".65rem", color: "#2e3530", marginLeft: "auto" }}>Use new money first to reduce selling.</span>
        </div>
        {newMoney > 0 && trades.some((t) => t.diff > 0) && (
          <div style={{ padding: ".6rem 1rem", fontSize: ".68rem", color: "#b8f5a0", background: "#0e1410", borderBottom: "1px solid #1e2420" }}>
            <b>Auto-distribute ₹{fmt(newMoney)}:</b>{" "}
            {(() => {
              const buyTrades = trades.filter((t) => t.diff > 0);
              const totalShortfall = buyTrades.reduce((sum, t) => sum + t.diff, 0);
              return buyTrades
                .map((t) => {
                  const alloc = totalShortfall > 0 ? (t.diff / totalShortfall) * newMoney : 0;
                  return alloc > 0 ? `${CAT_META[t.cat].label} (+₹${fmt(alloc)})` : null;
                })
                .filter(Boolean)
                .join(" | ");
            })()}
          </div>
        )}
      </div>

      {/* ── Tax warning ── */}
      {hasSellEquity && (
        <div className="panel" style={{ borderColor: "#2a2000" }}>
          <div className="tax-bar">
            <b>Tax alert:</b> A sell recommendation appears for Equity. Check STCG if holdings are less than 12 months, and consider SIP deployment before redeeming.
          </div>
        </div>
      )}

      {/* ── Allocation vs Target ── */}
      <div className="panel">
        <div className="ph">Allocation vs target</div>
        <div className="alloc-section">
          {Object.keys(catTargetPct).map((cat) => {
            const target = catTargetPct[cat];
            const actual = catActualPct[cat];
            if (target === 0 && actual === 0) return null;
            const meta = CAT_META[cat];
            const drift = catDrift[cat];
            const hasDrift = Math.abs(drift) > 1;
            return (
              <div key={cat} className="alloc-row">
                <div className="alloc-meta">
                  <div className="alloc-left">
                    <span className="alloc-name">{meta.label}</span>
                    {hasDrift && (
                      <span className="drift-badge">DRIFT</span>
                    )}
                  </div>
                  <div className="alloc-nums">
                    <span className="alloc-actual" style={{ color: hasDrift ? "#f5d68a" : meta.color }}>
                      {actual.toFixed(1)}%
                    </span>
                    <span className="alloc-sep">target {target}%</span>
                    <span className={drift > 0.3 ? "drift-up" : drift < -0.3 ? "drift-dn" : "drift-ok"}>
                      {pct(drift)}
                    </span>
                  </div>
                </div>
                <div className="bar-track">
                  <div
                    className="bar-actual"
                    style={{ width: `${Math.min(actual, 100)}%`, background: meta.color, opacity: 0.7, transition: "width .4s" }}
                  />
                  <div className="bar-target-tick" style={{ left: `${Math.min(target, 100)}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Trade recommendations ── */}
      <div className="panel">
        <div className="ph">Trade recommendations</div>
        {!needsRebalance && (
          <div className="empty" style={{ color: "#70c870" }}>Portfolio is within 1% drift — no rebalance needed.</div>
        )}
        {needsRebalance && (
          <>
            <div className="trade-col-hdr">
              <div className="col-label hint-badge" title="The broad asset class">Category</div>
              <div className="col-label hint-badge" title="Net transaction required">Action</div>
              <div className="col-label col-r hint-badge" title="Your current portfolio weight for this category">Current</div>
              <div className="col-label col-r hint-badge" title="Your desired portfolio weight based on the strategy">Target</div>
              <div className="col-label col-r hint-badge" title="The net cash (₹) amount needed to buy or sell to exactly hit your target">Amount</div>
            </div>
            {trades.map((trade) => {
              const meta = CAT_META[trade.cat];
              const actionClass = trade.action === "buy" ? "pos" : trade.action === "sell" ? "neg" : "muted";
              return (
                <div key={trade.cat} className={`trade-row trade-${trade.action}`}>
                  <div className="trade-cat">
                    <span className={`cat-pill ${meta.pill}`}>{meta.label}</span>
                  </div>
                  <div className="trade-action">
                    <span className={`act-badge ${trade.action === "buy" ? "act-buy" : trade.action === "sell" ? "act-sell" : "act-hold"}`}>
                      {trade.action}
                    </span>
                  </div>
                  <div className={`trade-num muted`}>{catActualPct[trade.cat].toFixed(1)}%</div>
                  <div className={`trade-num muted`}>{catTargetPct[trade.cat].toFixed(1)}%</div>
                  <div className={`trade-num ${actionClass}`}>
                    {trade.action !== "hold" ? `${trade.diff > 0 ? "+" : ""}${fmt(trade.diff)}` : "balanced"}
                  </div>
                </div>
              );
            })}
            <div className="disclaimer">
              This view is Groww-specific and shows category-level guidance only. Always verify fund-level actions before transacting.<br/><br/>
              <i>* Note on New Money: Any cash deployed above increases your total Portfolio Value for target calculations, but it is not automatically added to the "Current" allocation numbers in this table. The "Amount" column tells you exactly the net trade needed to reach the target.</i>
            </div>
          </>
        )}
      </div>

      {/* ── Fund-level hints ── */}
      {needsRebalance && (
        <div className="panel">
          <div className="ph">Fund-level hints</div>
          <div className="tbl-wrap">
            <table>
              <thead>
                <tr>
                  <th className="hint-badge" title="Name of the mutual fund">Fund</th>
                  <th className="hint-badge" title="The asset class category the fund belongs to">Category</th>
                  <th className="r hint-badge" title="Current market value of this fund">Value</th>
                  <th className="r hint-badge" title="What percentage this fund is of its category">Weight</th>
                  <th className="r hint-badge" title="Suggested action to help rebalance">Suggested action</th>
                </tr>
              </thead>
              <tbody>
                {trades
                  .flatMap((trade) => {
                    const categoryHoldings = holdings.filter((h) => h.cat === trade.cat);
                    const catValue = categoryHoldings.reduce((sum, h) => sum + h.value, 0) || 1;
                    return categoryHoldings.map((holding) => ({
                      ...holding,
                      action: trade.action,
                      weightInCat: (holding.value / catValue) * 100,
                    }));
                  })
                  .sort((a, b) => b.value - a.value)
                  .map((holding) => (
                    <tr key={`${holding.id}-${holding.action}`}>
                      <td><div className="f-name" title={holding.name}>{holding.name}</div></td>
                      <td><span className={`cat-pill ${CAT_META[holding.cat].pill}`}>{CAT_META[holding.cat].label}</span></td>
                      <td className="num">{fmt(holding.value)}</td>
                      <td className="num muted">{holding.weightInCat.toFixed(1)}%</td>
                      <td className="r">
                        <span
                          className={`act-badge hint-badge ${holding.action === "sell" ? "act-sell" : holding.action === "hold" ? "act-hold" : "act-buy"}`}
                          title={
                            holding.action === "sell"
                              ? "Sell a portion of this fund to reduce your allocation and realign with your target strategy."
                              : holding.action === "hold"
                              ? "Hold this fund. Its current allocation is balanced or within an acceptable range."
                              : "Invest new money or start a SIP in this fund to increase your allocation to hit your target."
                          }
                        >
                          {holding.action === "sell" ? "Consider redeeming" : holding.action === "hold" ? "No change" : "Top up via SIP"}
                        </span>
                      </td>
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
