import { useState, useMemo, useRef, useCallback } from "react";
import ImportSection from "./components/ImportSection";
import HoldingsSection from "./components/HoldingsSection";
import StrategySection from "./components/StrategySection";
import AnalysisSection from "./components/AnalysisSection";
import { SAMPLE_HOLDINGS, STRATEGIES } from "./utils/constants";
import { parseGrowwFile } from "./utils/parsers";
import "./styles.css";

export default function App() {
  const [tab, setTab] = useState("import");
  const [holdings, setHoldings] = useState(SAMPLE_HOLDINGS);
  const [stratId, setStratId] = useState("balanced");
  const [customAlloc, setCustomAlloc] = useState({ eq: 60, dt: 30, hg: 10, gold: 0 });
  const [trigger, setTrigger] = useState("threshold");
  const [threshold, setThreshold] = useState(5);
  const [newMoney, setNewMoney] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const fileRef = useRef(null);

  const strat = useMemo(() => {
    const selected = STRATEGIES.find((s) => s.id === stratId) || STRATEGIES[0];
    return stratId === "custom" ? { ...selected, ...customAlloc } : selected;
  }, [stratId, customAlloc]);

  const totalValue = useMemo(() => holdings.reduce((sum, item) => sum + item.value, 0) + Number(newMoney), [holdings, newMoney]);

  const catTotals = useMemo(() => {
    const totals = { eq: 0, dt: 0, hg: 0, gold: 0, un: 0 };
    holdings.forEach((item) => { totals[item.cat] = (totals[item.cat] || 0) + item.value; });
    return totals;
  }, [holdings]);

  const catActualPct = useMemo(() => {
    const base = totalValue || 1;
    return {
      eq: catTotals.eq / base * 100,
      dt: catTotals.dt / base * 100,
      hg: catTotals.hg / base * 100,
      gold: catTotals.gold / base * 100,
      un: catTotals.un / base * 100,
    };
  }, [catTotals, totalValue]);

  const catTargetPct = useMemo(() => ({ eq: strat.eq || 0, dt: strat.dt || 0, hg: strat.hg || 0, gold: strat.gold || 0, un: 0 }), [strat]);

  const catDrift = useMemo(() => ({
    eq: catActualPct.eq - catTargetPct.eq,
    dt: catActualPct.dt - catTargetPct.dt,
    hg: catActualPct.hg - catTargetPct.hg,
    gold: catActualPct.gold - catTargetPct.gold,
  }), [catActualPct, catTargetPct]);

  const maxDrift = useMemo(() => Math.max(...Object.values(catDrift).map(Math.abs)), [catDrift]);
  const needsRebalance = maxDrift >= threshold;

  const trades = useMemo(() => {
    if (totalValue === 0) return [];
    return ["eq", "dt", "hg", "gold"].map((cat) => {
      const target = catTargetPct[cat] / 100 * totalValue;
      const actual = catTotals[cat];
      const diff = target - actual;
      const drift = catActualPct[cat] - catTargetPct[cat];
      const action = Math.abs(diff) < 500 ? "hold" : diff > 0 ? "buy" : "sell";
      return { cat, target, actual, diff, drift, action };
    }).sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff));
  }, [catTotals, catActualPct, catTargetPct, totalValue]);

  const hasSellEquity = trades.some((trade) => trade.cat === "eq" && trade.action === "sell");

  const setCat = useCallback((id, cat) => {
    setHoldings((prev) => prev.map((item) => item.id === id ? { ...item, cat } : item));
  }, []);

  const handleUpload = useCallback(async (file) => {
    setErrorMessage("");
    try {
      const parsed = await parseGrowwFile(file);
      if (!parsed.length) {
        setErrorMessage("No Groww holdings were detected. Upload a valid Groww CSV or XLSX file.");
        return;
      }
      setHoldings(parsed);
      setTab("holdings");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : String(error));
    }
  }, []);

  const handleFilePick = useCallback(() => fileRef.current?.click(), [fileRef]);

  return (
    <div className="app">
      <div className="hdr">
        <div>
          <div className="title">Groww Portfolio Rebalancer</div>
          <div className="sub">Groww-only broker support</div>
        </div>
      </div>

      <div className="tabs">
        {[ ["import", "Import"], ["holdings", "Holdings"], ["strategy", "Strategy"], ["analysis", "Rebalance"] ].map(([id, label]) => (
          <button key={id} className={`tab${tab === id ? " active" : ""}`} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>

      {tab === "import" && (
        <ImportSection
          dragging={dragging}
          setDragging={setDragging}
          fileRef={fileRef}
          onFileSelect={handleUpload}
          onUploadClick={handleFilePick}
          errorMessage={errorMessage}
          setTab={setTab}
        />
      )}

      {tab === "holdings" && (
        <HoldingsSection
          holdings={holdings}
          totalValue={totalValue}
          newMoney={newMoney}
          setCat={setCat}
        />
      )}

      {tab === "strategy" && (
        <StrategySection
          stratId={stratId}
          setStratId={setStratId}
          customAlloc={customAlloc}
          setCustomAlloc={setCustomAlloc}
          customTotal={(customAlloc.eq || 0) + (customAlloc.dt || 0) + (customAlloc.hg || 0) + (customAlloc.gold || 0)}
          trigger={trigger}
          setTrigger={setTrigger}
          threshold={threshold}
          setThreshold={setThreshold}
        />
      )}

      {tab === "analysis" && (
        <AnalysisSection
          totalValue={totalValue}
          maxDrift={maxDrift}
          needsRebalance={needsRebalance}
          stratName={strat.name}
          threshold={threshold}
          newMoney={newMoney}
          setNewMoney={setNewMoney}
          hasSellEquity={hasSellEquity}
          catActualPct={catActualPct}
          catTargetPct={catTargetPct}
          catTotals={catTotals}
          catDrift={catDrift}
          trades={trades}
          holdings={holdings}
        />
      )}
    </div>
  );
}
