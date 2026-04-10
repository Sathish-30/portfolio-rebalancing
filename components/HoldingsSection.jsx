import React from "react";
import { CAT_META } from "../utils/constants";
import { fmt } from "../utils/format";

function SummaryBanner({ summary, holdings }) {
  const calculatedInvested = holdings.reduce((sum, h) => sum + (h.invested || 0), 0);
  const calculatedCurrent = holdings.reduce((sum, h) => sum + (h.value || 0), 0);

  const totalInvested = summary?.totalInvested ?? (calculatedInvested > 0 ? calculatedInvested : null);
  const totalValue = summary?.totalValue ?? (calculatedCurrent > 0 ? calculatedCurrent : null);
  const xirr = summary?.xirr ?? null;

  const pl = summary?.profitLoss ?? (totalValue != null && totalInvested != null ? totalValue - totalInvested : null);
  const plPct = summary?.profitLossPct ?? (pl != null && totalInvested ? ((pl / totalInvested) * 100) : null);
  const isGain = pl != null && pl >= 0;

  return (
    <div className="summary-banner">
      <div className="sum-item">
        <div className="sum-lbl">Invested</div>
        <div className="sum-val">{totalInvested != null ? fmt(totalInvested, true) : "—"}</div>
      </div>
      <div className="sum-divider" />
      <div className="sum-item">
        <div className="sum-lbl">Current Value</div>
        <div className="sum-val">{totalValue != null ? fmt(totalValue, true) : "—"}</div>
      </div>
      <div className="sum-divider" />
      <div className="sum-item">
        <div className="sum-lbl">P&amp;L</div>
        <div className={`sum-val ${isGain ? "green" : "red"}`}>
          {pl != null ? `${isGain ? "+" : ""}${fmt(pl, true)}` : "—"}
        </div>
      </div>
      <div className="sum-divider" />
      <div className="sum-item">
        <div className="sum-lbl">XIRR</div>
        <div className={`sum-val ${xirr != null && xirr >= 0 ? "green" : "red"}`}>
          {xirr != null ? `${xirr >= 0 ? "+" : ""}${xirr.toFixed(2)}%` : "—"}
        </div>
      </div>
      <div className="sum-divider" />
      <div className="sum-item">
        <div className="sum-lbl">Funds</div>
        <div className="sum-val">{holdings.length}</div>
      </div>
    </div>
  );
}

export default function HoldingsSection({ holdings, totalValue, newMoney, setCat, portfolioSummary }) {
  const totalCurrent = holdings.reduce((sum, h) => sum + h.value, 0);

  return (
    <>
      <SummaryBanner summary={portfolioSummary} holdings={holdings} />

      {!portfolioSummary && (
        <div className="stat-bar">
          <div className="stat">
            <div className="stat-lbl">Total value</div>
            <div className="stat-val green">{fmt(totalCurrent, true)}</div>
          </div>
          <div className="stat">
            <div className="stat-lbl">Funds</div>
            <div className="stat-val">{holdings.length}</div>
          </div>
        </div>
      )}

      <div className="panel">
        <div className="ph">Holdings — override categories if auto-detected incorrectly</div>
        <div className="tbl-wrap">
          <table>
            <thead>
              <tr>
                <th>Fund</th>
                <th>AMC</th>
                <th>Category</th>
                <th className="r">Units</th>
                <th className="r">Invested</th>
                <th className="r">Current Value</th>
                <th className="r">Returns</th>
                <th className="r">Alloc</th>
              </tr>
            </thead>
            <tbody>
              {holdings.map((h) => {
                const alloc = totalCurrent > 0 ? (h.value / totalCurrent) * 100 : 0;
                const isGain = h.returns >= 0;
                return (
                  <tr key={h.id}>
                    <td>
                      <div className="f-name" title={h.name}>{h.name}</div>
                      {h.folio && <div className="f-folio">Folio: {h.folio}</div>}
                    </td>
                    <td>
                      <div className="f-folio">{h.amc || "—"}</div>
                    </td>
                    <td>
                      <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                        {h.subCat && (
                          <div className="f-folio" style={{ color: "#a0aec0" }}>{h.category} › {h.subCat}</div>
                        )}
                        <select className="cat-sel" value={h.cat} onChange={(e) => setCat(h.id, e.target.value)}>
                          <option value="eq">Equity</option>
                          <option value="dt">Debt</option>
                          <option value="gold">Gold</option>
                          <option value="un">Other</option>
                        </select>
                      </div>
                    </td>
                    <td className="num muted">{h.units ? h.units.toLocaleString("en-IN", { maximumFractionDigits: 3 }) : "—"}</td>
                    <td className="num muted">{h.invested ? fmt(h.invested) : "—"}</td>
                    <td className="num">{fmt(h.value)}</td>
                    <td className={`num ${isGain ? "green" : "red"}`}>
                      {h.returns ? `${isGain ? "+" : ""}${fmt(h.returns)}` : "—"}
                      {h.xirr && h.xirr !== "N/A" && (
                        <div className="f-folio" style={{ color: "#a0aec0" }}>XIRR: {h.xirr}</div>
                      )}
                    </td>
                    <td className="num muted">{alloc.toFixed(1)}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
