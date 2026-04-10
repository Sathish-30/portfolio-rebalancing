import * as XLSX from "xlsx";

// ─────────────────────────────────────────────────────────────────────────────
// Category classification
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Map Groww's explicit Category / Sub-category columns to internal cat codes.
 * Falls back to keyword-scan on scheme name if both are empty.
 */
function classifyCat(category = "", subCat = "", schemeName = "") {
  const cat = String(category || "").trim().toLowerCase();
  const sub = String(subCat || "").trim().toLowerCase();
  const name = String(schemeName || "").trim().toLowerCase();

  // Direct category match (Groww uses these exact strings)
  if (cat === "equity") return "eq";
  if (cat === "debt") return "dt";
  if (cat === "hybrid") {
    // Hybrid sub-cats
    if (/gold|silver|commodity/i.test(sub)) return "gold";
    return "eq";
  }
  if (/gold|silver|commodity|precious/i.test(cat)) return "gold";
  if (/solution|retirement|children/i.test(cat)) return "eq";
  if (/other|fof|fund of fund|overseas|international|global/i.test(cat)) return "eq";

  // Keyword fallback on scheme name
  if (/gold|silver|commodity/i.test(name)) return "gold";
  if (/international|global|nasdaq|s&p|overseas|foreign|fof|fund of fund/i.test(name)) return "eq";
  if (
    /liquid|overnight|money market|ultra short|low duration|short duration|medium duration|long duration|gilt|corporate bond|credit risk|banking and psu|floater|fixed maturity|debt|bond/i.test(name)
  )
    return "dt";
  if (
    /equity|nifty|sensex|bluechip|flexi|midcap|smallcap|multicap|large cap|elss|sectoral|thematic|focused|dividend/i.test(
      name
    )
  )
    return "eq";

  return "un";
}

// ─────────────────────────────────────────────────────────────────────────────
// Core sheet parser — works with raw 2-D array (header: 1 mode)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Given a 2-D array of cell values (rows × cols), find the header row that
 * contains "Scheme Name" (or similar), build a column index map, and then
 * parse every subsequent row as a holding.
 *
 * Also extracts the HOLDING SUMMARY block (Total Invested, Current Value, XIRR).
 *
 * Returns: { holdings: Holding[], summary: Summary | null }
 */
function parseRawRows(rows) {
  let headerRowIdx = -1;
  let colMap = {}; // { fieldName: colIndex }

  // ── Step 1: find the header row ──────────────────────────────────────────
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    if (!Array.isArray(row)) continue;
    const normalized = row.map((c) => String(c ?? "").trim().toLowerCase());
    // Groww uses "Scheme Name" as the first data column header
    if (normalized.some((c) => c === "scheme name" || c === "fund name" || c === "scheme/fund name")) {
      headerRowIdx = r;
      // Build column index map
      normalized.forEach((cell, idx) => {
        colMap[cell] = idx;
      });
      break;
    }
  }

  // ── Step 2: extract HOLDING SUMMARY (look above header row) ──────────────
  let summary = null;
  for (let r = 0; r < Math.min(headerRowIdx === -1 ? rows.length : headerRowIdx, rows.length); r++) {
    const row = rows[r];
    if (!Array.isArray(row)) continue;
    const joined = row.map((c) => String(c ?? "").trim().toLowerCase()).join("|");

    // Groww summary header row contains "total invested" and "current"
    if (joined.includes("total invest") && joined.includes("current")) {
      // Next non-empty row has the values
      for (let v = r + 1; v < rows.length; v++) {
        const valRow = rows[v];
        if (!Array.isArray(valRow)) continue;
        const hasValue = valRow.some((c) => c !== "" && c != null);
        if (!hasValue) continue;

        // Map headers from row r to values from row v
        const hdrs = rows[r].map((c) => String(c ?? "").trim().toLowerCase());
        const vals = valRow;

        const get = (pattern) => {
          const idx = hdrs.findIndex((h) => pattern.test(h));
          if (idx === -1) return null;
          const raw = String(vals[idx] ?? "").replace(/[,%]/g, "").trim();
          const parsed = parseFloat(raw);
          return isNaN(parsed) ? null : parsed;
        };

        summary = {
          totalInvested: get(/total\s*invested/i),
          totalValue: get(/current.*(portfolio|value)/i) ?? get(/^current/i),
          profitLoss: get(/profit[\s/&-]*loss|^p\s*&\s*l/i),
          profitLossPct: get(/profit[\s/&-]*loss.*%|^p\s*&\s*l.*%|%.*profit/i),
          xirr: get(/xirr/i),
        };
        break;
      }
      break;
    }
  }

  if (headerRowIdx === -1) return { holdings: [], summary };

  // ── Step 3: parse data rows ───────────────────────────────────────────────
  const col = (name) => colMap[name] ?? -1;

  // Helper: read a cell value from a row by column name variants
  const read = (row, ...names) => {
    for (const n of names) {
      const idx = col(n);
      if (idx !== -1 && row[idx] != null && String(row[idx]).trim() !== "") {
        return String(row[idx]).trim();
      }
    }
    return "";
  };

  const readNum = (row, ...names) => {
    const raw = read(row, ...names);
    return parseFloat(raw.replace(/[,%]/g, "")) || 0;
  };

  const holdings = [];
  for (let r = headerRowIdx + 1; r < rows.length; r++) {
    const row = rows[r];
    if (!Array.isArray(row)) continue;
    // Skip fully-empty rows
    if (row.every((c) => c == null || String(c).trim() === "")) continue;

    const schemeName = read(row, "scheme name", "fund name", "scheme/fund name");
    if (!schemeName) continue;
    // Skip total / summary rows
    if (/^(total|grand total|subtotal)/i.test(schemeName)) continue;

    const category = read(row, "category");
    const subCat = read(row, "sub-category", "sub category", "subcategory");
    const folio = read(row, "folio no.", "folio no", "folio");
    const amc = read(row, "amc");
    const source = read(row, "source");
    const units = readNum(row, "units", "quantity", "qty");
    const invested = readNum(row, "invested value", "invested amount", "purchase value", "invested");
    const value = readNum(row, "current value", "present value", "current balance", "value");
    const returns = readNum(row, "returns", "return");
    const xirr = read(row, "xirr");

    const computedValue = value || (units > 0 && invested > 0 ? invested + returns : 0);
    if (!computedValue && !units) continue;

    holdings.push({
      id: `groww-${Math.random().toString(36).slice(2, 9)}`,
      name: schemeName,
      amc,
      category,
      subCat,
      folio,
      source,
      units,
      invested,
      value: computedValue,
      returns,
      xirr,
      cat: classifyCat(category, subCat, schemeName),
    });
  }

  return { holdings, summary };
}

// ─────────────────────────────────────────────────────────────────────────────
// Public API
// ─────────────────────────────────────────────────────────────────────────────

export function parseGrowwSheet(arrayBuffer) {
  const workbook = XLSX.read(arrayBuffer, { type: "array", raw: false });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  // Read as 2-D array so we can scan for the header row dynamically
  const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: "" });
  return parseRawRows(rows);
}

export function parseGrowwCSV(text) {
  const workbook = XLSX.read(text, { type: "string", raw: false });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: "" });
  return parseRawRows(rows);
}

export async function parseGrowwFile(file) {
  const extension = (file.name.split(".").pop() || "").toLowerCase();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Unable to read file."));
    reader.onload = (event) => {
      try {
        if (extension === "xlsx" || extension === "xls") {
          resolve(parseGrowwSheet(event.target.result));
          return;
        }
        if (extension === "csv" || extension === "txt") {
          resolve(parseGrowwCSV(event.target.result));
          return;
        }
        reject(new Error("Unsupported file type. Please upload the Groww portfolio XLSX or CSV export."));
      } catch (error) {
        reject(error instanceof Error ? error : new Error(String(error)));
      }
    };

    if (extension === "xlsx" || extension === "xls") {
      reader.readAsArrayBuffer(file);
    } else {
      reader.readAsText(file, "utf-8");
    }
  });
}
