export const STRATEGIES = [
  {
    id: "balanced",
    name: "Balanced",
    desc: "Classic allocation for moderate risk investors.",
    eq: 60, dt: 30, hg: 10, gold: 0,
    pips: ["60% Equity", "30% Debt", "10% Hedge"],
  },
  {
    id: "aggressive",
    name: "Aggressive Growth",
    desc: "High equity tilt for long horizon investors.",
    eq: 80, dt: 15, hg: 5, gold: 0,
    pips: ["80% Equity", "15% Debt", "5% Hedge"],
  },
  {
    id: "conservative",
    name: "Conservative",
    desc: "Lower volatility, stronger income focus.",
    eq: 30, dt: 55, hg: 5, gold: 10,
    pips: ["30% Equity", "55% Debt", "5% Hedge", "10% Gold"],
  },
  {
    id: "nifty_plus",
    name: "Nifty Plus",
    desc: "India-focused index-heavy allocation.",
    eq: 70, dt: 20, hg: 5, gold: 5,
    pips: ["70% Equity", "20% Debt", "5% Hedge", "5% Gold"],
  },
  {
    id: "allweather",
    name: "All Weather",
    desc: "Diversified across cycles with hedge exposure.",
    eq: 30, dt: 40, hg: 15, gold: 15,
    pips: ["30% Equity", "40% Debt", "15% Hedge", "15% Gold"],
  },
  {
    id: "custom",
    name: "Custom",
    desc: "Set your own target allocation percentages.",
    eq: 60, dt: 30, hg: 10, gold: 0,
    pips: ["Custom"],
  },
];

export const CAT_KEYWORDS = {
  eq: ["equity", "nifty", "sensex", "bluechip", "flexi", "midcap", "smallcap", "multicap", "large cap", "elss", "sectoral", "thematic", "focused", "dividend yield", "growth", "balanced advantage", "dynamic asset"],
  dt: ["debt", "liquid", "overnight", "money market", "ultra short", "low duration", "short duration", "medium duration", "long duration", "gilt", "corporate bond", "credit risk", "banking and psu", "floater", "fixed maturity", "income", "bond"],
  hg: ["international", "global", "us fund", "nasdaq", "s&p", "arbitrage", "hedge", "fund of fund", "fof", "overseas", "world", "foreign", "multi asset"],
  gold: ["gold", "silver", "commodity", "precious metal"],
};

export const CAT_META = {
  eq: { label: "Equity", pill: "cat-eq", color: "#70c870", bar: "#1d5c1d" },
  dt: { label: "Debt", pill: "cat-dt", color: "#7070f0", bar: "#1d1d5c" },
  hg: { label: "Hedge", pill: "cat-hg", color: "#f0a070", bar: "#5c3010" },
  gold: { label: "Gold", pill: "cat-gold", color: "#f5d68a", bar: "#5c4010" },
  un: { label: "Other", pill: "cat-un", color: "#4a5248", bar: "#2a2e2b" },
};

export const SAMPLE_HOLDINGS = [
  { id: 1, name: "Mirae Asset Large Cap Fund - Direct", folio: "12345001", units: 250, nav: 92.5, value: 23125, cat: "eq" },
  { id: 2, name: "HDFC Flexicap Fund - Direct Growth", folio: "12345002", units: 180, nav: 78.3, value: 14094, cat: "eq" },
  { id: 3, name: "ICICI Pru Short Term Fund - Direct", folio: "12345006", units: 800, nav: 52.1, value: 41680, cat: "dt" },
  { id: 4, name: "Kotak Liquid Fund - Direct Growth", folio: "12345008", units: 50, nav: 4202, value: 21010, cat: "dt" },
  { id: 5, name: "Mirae Asset NYSE FANG+ ETF FoF", folio: "12345009", units: 500, nav: 35.6, value: 17800, cat: "hg" },
  { id: 6, name: "Sovereign Gold Bond - Series VIII", folio: "12345011", units: 10, nav: 6850, value: 68500, cat: "gold" },
];
