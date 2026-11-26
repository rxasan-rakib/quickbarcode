/**
 * QuickBarcode — Batch / Sequential Series & CSV / Excel Import Engine
 */
window.LF_BATCH = (function () {
  /**
   * Generates sequential label items from user sequence settings
   */
  function generateSequence(seqConfig, baseData) {
    const prefix = seqConfig.prefix ?? "SKU-";
    const suffix = seqConfig.suffix ?? "";
    const start = parseInt(seqConfig.start, 10) || 1;
    const count = Math.max(1, Math.min(1000, parseInt(seqConfig.count, 10) || 10));
    const step = Math.max(1, parseInt(seqConfig.step, 10) || 1);
    const pad = Math.max(0, Math.min(12, parseInt(seqConfig.pad, 10) || 4));
    const copies = Math.max(1, Math.min(100, parseInt(seqConfig.copies, 10) || 1));

    const items = [];
    for (let i = 0; i < count; i++) {
      const numStr = String(start + i * step).padStart(pad, "0");
      const code = `${prefix}${numStr}${suffix}`;
      items.push({
        ...baseData,
        code,
        copies
      });
    }
    return items;
  }

  /**
   * Parses CSV or Tab-separated data pasted directly from Excel / Google Sheets
   * Columns supported: code, title, subtitle, price, brand, copies
   */
  function parseCSV(text, baseData) {
    const rawLines = String(text || "")
      .replace(/\r\n/g, "\n")
      .replace(/\r/g, "\n")
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    if (rawLines.length === 0) return [];

    // Detect delimiter: tab (Excel paste) or comma or semicolon
    const firstLine = rawLines[0];
    let delimiter = ",";
    if (firstLine.includes("\t")) delimiter = "\t";
    else if (!firstLine.includes(",") && firstLine.includes(";")) delimiter = ";";

    const rows = rawLines.map((line) => splitDelimitedLine(line, delimiter));

    // Detect if first row is header
    const headerCandidates = rows[0].map((c) => c.toLowerCase().trim());
    const hasHeader =
      headerCandidates.includes("code") ||
      headerCandidates.includes("barcode") ||
      headerCandidates.includes("sku") ||
      headerCandidates.includes("title") ||
      headerCandidates.includes("name") ||
      headerCandidates.includes("price");

    let colMap = { code: 0, title: 1, subtitle: 2, price: 3, brand: 4, copies: 5 };
    let startIdx = 0;

    if (hasHeader) {
      startIdx = 1;
      colMap = { code: -1, title: -1, subtitle: -1, price: -1, brand: -1, copies: -1 };
      headerCandidates.forEach((h, idx) => {
        if (["code", "barcode", "sku", "id", "ean", "upc"].includes(h)) colMap.code = idx;
        else if (["title", "name", "product", "item", "product_name"].includes(h)) colMap.title = idx;
        else if (["subtitle", "variant", "details", "desc", "description", "batch", "size"].includes(h)) colMap.subtitle = idx;
        else if (["price", "mrp", "amount", "cost"].includes(h)) colMap.price = idx;
        else if (["brand", "store", "shop", "company"].includes(h)) colMap.brand = idx;
        else if (["copies", "qty", "quantity", "count"].includes(h)) colMap.copies = idx;
      });
      if (colMap.code === -1) colMap.code = 0;
    }

    const items = [];
    for (let i = startIdx; i < rows.length && items.length < 1000; i++) {
      const cols = rows[i];
      const getVal = (idx, fallback) =>
        idx >= 0 && cols[idx] !== undefined && cols[idx].trim() !== "" ? cols[idx].trim() : fallback;

      const code = getVal(colMap.code, "");
      if (!code) continue;

      const copiesRaw = parseInt(getVal(colMap.copies, "1"), 10);
      items.push({
        ...baseData,
        code,
        title: getVal(colMap.title, baseData.title),
        subtitle: getVal(colMap.subtitle, baseData.subtitle),
        price: getVal(colMap.price, baseData.price),
        brand: getVal(colMap.brand, baseData.brand),
        copies: isNaN(copiesRaw) ? 1 : Math.max(1, Math.min(200, copiesRaw))
      });
    }
    return items;
  }

  function splitDelimitedLine(line, delimiter) {
    if (delimiter === "\t") return line.split("\t");
    const result = [];
    let current = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === delimiter && !inQuotes) {
        result.push(current);
        current = "";
      } else {
        current += ch;
      }
    }
    result.push(current);
    return result;
  }

  /**
   * Expands batch items into the flat list of physical labels to print (respecting copies)
   */
  function expandLabels(design, batchState) {
    if (batchState.mode === "single") {
      const copies = Math.max(1, Math.min(500, parseInt(batchState.singleCopies, 10) || 1));
      return Array.from({ length: copies }, () => ({ ...design.data }));
    }

    const source =
      batchState.mode === "sequence"
        ? generateSequence(batchState.sequence, design.data)
        : parseCSV(batchState.csvText, design.data);

    if (source.length === 0) {
      return [{ ...design.data }];
    }

    const expanded = [];
    for (const item of source) {
      const c = Math.max(1, Math.min(200, item.copies || 1));
      for (let k = 0; k < c; k++) {
        expanded.push(item);
        if (expanded.length >= 2000) return expanded;
      }
    }
    return expanded;
  }

  function getSampleCSV() {
    return [
      "code,title,subtitle,price,brand,copies",
      "SKU-2026-0001,Cotton Crew T-Shirt,Size: M • Black,19.99,URBAN THREADS,2",
      "SKU-2026-0002,Cotton Crew T-Shirt,Size: L • Navy,19.99,URBAN THREADS,2",
      "SKU-2026-0003,Slim Denim Jeans,Size: 32 • Indigo,49.50,URBAN THREADS,1",
      "SKU-2026-0004,Canvas Sneakers,Size: 42 • White,64.00,URBAN THREADS,1"
    ].join("\n");
  }

  return {
    generateSequence,
    parseCSV,
    expandLabels,
    getSampleCSV
  };
})();
