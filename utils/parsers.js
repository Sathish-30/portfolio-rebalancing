import { CAT_KEYWORDS } from "./constants";
import * as XLSX from "xlsx";

function guessCat(name = "") {
  const normalized = String(name || "").toLowerCase();
  for (const [cat, kws] of Object.entries(CAT_KEYWORDS)) {
    if (kws.some(k => normalized.includes(k))) return cat;
  }
  return "un";
}

function mapGrowwRow(row) {
  const record = { name: "", folio: "", units: 0, nav: 0, value: 0 };
  for (const key of Object.keys(row)) {
    const norm = key.trim().toLowerCase();
    const raw = row[key];
    const text = String(raw || "").trim();
    if (/scheme|fund|name/i.test(norm)) {
      record.name = text;
      continue;
    }
    if (/folio/i.test(norm)) {
      record.folio = text;
      continue;
    }
    if (/unit|quantity|qty/i.test(norm)) {
      record.units = parseFloat(text.replace(/,/g, "")) || 0;
      continue;
    }
    if (/nav|price/i.test(norm)) {
      record.nav = parseFloat(text.replace(/,/g, "")) || 0;
      continue;
    }
    if (/current\s*value|present\s*value|current\s*balance|value|amount|worth/i.test(norm)) {
      record.value = parseFloat(text.replace(/,/g, "")) || 0;
    }
  }
  if (!record.name || /total|grand/i.test(record.name.toLowerCase())) return null;
  if (!record.value && record.units && record.nav) record.value = record.units * record.nav;
  if (!record.value) return null;
  return {
    id: `groww-${Math.random().toString(36).slice(2, 9)}`,
    name: record.name,
    folio: record.folio,
    units: record.units,
    nav: record.nav,
    value: record.value,
    cat: guessCat(record.name),
  };
}

function parseGrowwRows(rows) {
  if (!Array.isArray(rows) || rows.length === 0) return [];
  return rows.map(mapGrowwRow).filter(Boolean);
}

export function parseGrowwCSV(text) {
  const workbook = XLSX.read(text, { type: "string", raw: false });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" });
  return parseGrowwRows(rows);
}

export function parseGrowwSheet(arrayBuffer) {
  const workbook = XLSX.read(arrayBuffer, { type: "array", raw: false });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" });
  return parseGrowwRows(rows);
}

export async function parseGrowwFile(file) {
  const extension = (file.name.split(".").pop() || "").toLowerCase();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Unable to read file."));
    reader.onload = (event) => {
      try {
        if (extension === "xlsx" || extension === "xls") {
          const parsed = parseGrowwSheet(event.target.result);
          resolve(parsed);
          return;
        }
        if (extension === "csv" || extension === "txt") {
          const parsed = parseGrowwCSV(event.target.result);
          resolve(parsed);
          return;
        }
        reject(new Error("Unsupported file type. Upload a Groww CSV or XLSX file."));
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
