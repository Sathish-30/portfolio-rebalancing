import React from "react";
import { CAT_META } from "../utils/constants";
import { fmt } from "../utils/format";

export default function HoldingsSection({ holdings, totalValue, newMoney, setCat }) {
  return (
    <>
      <div className="stat-bar">
        <div className="stat"><div className="stat-lbl">Total value</div><div className="stat-val green">{fmt(holdings.reduce((sum, h) => sum + h.value, 0), true)}</div></div>
        <div className="stat"><div className="stat-lbl">Funds</div><div className="stat-val">{holdings.length}</div></div>
      </div>

      <div className="panel">
        <div className="ph">Holdings list — override categories if needed</div>
        <div className="tbl-wrap">
          <table>
            <thead>
              <tr>
                <th>Fund</th>
                <th>Category</th>
                <th className="r">Units</th>
                <th className="r">NAV</th>
                <th className="r">Value</th>
                <th className="r">Alloc</th>
              </tr>
            </thead>
            <tbody>
              {holdings.map((h) => {
                const alloc = totalValue > 0 ? (h.value / (totalValue - Number(newMoney)) * 100) : 0;
                return (
                  <tr key={h.id}>
                    <td>
                      <div className="f-name" title={h.name}>{h.name}</div>
                      {h.folio && <div className="f-folio">Folio: {h.folio}</div>}
                    </td>
                    <td>
                      <select className="cat-sel" value={h.cat} onChange={(e) => setCat(h.id, e.target.value)}>
                        <option value="eq">Equity</option>
                        <option value="dt">Debt</option>
                        <option value="hg">Hedge</option>
                        <option value="gold">Gold</option>
                        <option value="un">Other</option>
                      </select>
                    </td>
                    <td className="num muted">{h.units ? h.units.toLocaleString("en-IN", { maximumFractionDigits: 2 }) : "—"}</td>
                    <td className="num muted">{h.nav ? fmt(h.nav) : "—"}</td>
                    <td className="num">{fmt(h.value)}</td>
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
