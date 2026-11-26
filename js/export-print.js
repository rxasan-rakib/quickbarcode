/**
 * QuickBarcode — Direct Print Engine, Multi-Page PDF Export, High-DPI PNG & Vector SVG Export
 * Uses native Canvas 2D text rendering so all 40+ loaded Google Fonts appear crisply in PNG & PDF exports.
 */
window.LF_EXPORT = (function () {
  // Clean up hidden print DOM after browser print dialog closes
  window.addEventListener("afterprint", () => {
    const printRoot = document.getElementById("print-root");
    if (printRoot) printRoot.innerHTML = "";
  });

  /**
   * Builds the exact physical #print-root DOM and injects exact @page dimensions, then opens native Print dialog
   */
  async function printLabels(design, sheetCfg, labelsList) {
    const printRoot = document.getElementById("print-root");
    if (!printRoot) return;
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    printRoot.innerHTML = "";

    let pageStyle = document.getElementById("dynamic-page-style");
    if (!pageStyle) {
      pageStyle = document.createElement("style");
      pageStyle.id = "dynamic-page-style";
      document.head.appendChild(pageStyle);
    }

    if (design.printMode === "thermal") {
      const w = design.widthMm;
      const h = design.heightMm;
      pageStyle.textContent = `@page { size: ${w}mm ${h}mm; margin: 0mm; }`;

      labelsList.forEach((rowData) => {
        const page = document.createElement("div");
        page.className = "print-thermal-page";
        page.style.width = `${w}mm`;
        page.style.height = `${h}mm`;

        const inner = document.createElement("div");
        inner.className = "print-label-inner";
        window.LF_EDITOR.renderLabelContent(inner, design, rowData, { useMm: true, interactive: false });

        page.appendChild(inner);
        printRoot.appendChild(page);
      });
    } else {
      const s = sheetCfg;
      pageStyle.textContent = `@page { size: ${s.pageW}mm ${s.pageH}mm; margin: 0mm; }`;
      const perPage = Math.max(1, s.cols * s.rows);
      const skip = Math.max(0, Math.min(perPage - 1, parseInt(s.skipSlots, 10) || 0));
      const { slotW, slotH } = window.LF_EDITOR.computeSheetSlotSize(s);

      const slotted = Array(skip).fill(null).concat(labelsList);
      const totalPages = Math.ceil(slotted.length / perPage);

      for (let p = 0; p < totalPages; p++) {
        const page = document.createElement("div");
        page.className = "print-sheet-page";
        page.style.width = `${s.pageW}mm`;
        page.style.height = `${s.pageH}mm`;

        for (let idx = 0; idx < perPage; idx++) {
          const rowData = slotted[p * perPage + idx];
          if (!rowData) continue;

          const r = Math.floor(idx / s.cols);
          const c = idx % s.cols;
          const left = s.marginLeft + c * (slotW + s.gapX);
          const top = s.marginTop + r * (slotH + s.gapY);

          const slot = document.createElement("div");
          slot.className = "print-label-slot" + (s.cutGuides ? " cut-guides" : "");
          slot.style.left = `${left}mm`;
          slot.style.top = `${top}mm`;
          slot.style.width = `${slotW}mm`;
          slot.style.height = `${slotH}mm`;

          const inner = document.createElement("div");
          inner.className = "print-label-inner";
          window.LF_EDITOR.renderLabelContent(inner, design, rowData, { useMm: true, interactive: false });

          slot.appendChild(inner);
          page.appendChild(slot);
        }
        printRoot.appendChild(page);
      }
    }

    setTimeout(() => {
      window.print();
    }, 60);
  }

  /**
   * Builds a standalone pure Vector SVG string for a single label (exact mm width & height)
   */
  function buildLabelSVGString(design, rowData) {
    const W = design.widthMm;
    const H = design.heightMm;
    const parts = [];
    const bg = design.bgColor || "#ffffff";
    const r = design.borderRadiusMm || 0;

    parts.push(`<rect x="0" y="0" width="${W}" height="${H}" rx="${r}" ry="${r}" fill="${esc(bg)}"/>`);

    if (design.borderEnabled) {
      const bw = design.borderWidthMm || 0.3;
      parts.push(
        `<rect x="${bw / 2}" y="${bw / 2}" width="${W - bw}" height="${H - bw}" rx="${r}" ry="${r}" fill="none" stroke="${esc(design.borderColor || "#000000")}" stroke-width="${bw}"/>`
      );
    }

    design.elements.forEach((el) => {
      if (!el.visible) return;
      const cx = el.x + el.w / 2;
      const cy = el.y + el.h / 2;
      const transform = el.rotation ? ` transform="rotate(${el.rotation} ${cx} ${cy})"` : "";

      if (el.type === "text") {
        let txt = window.LF_BARCODE.resolveTemplateText(el.text, rowData);
        if (el.uppercase) txt = txt.toUpperCase();
        const fontMm = (Number(el.fontSize) || 8) * 0.352778;
        const family = window.LF_EDITOR.getFontFamilyCSS(el.fontFamily);
        const anchor = el.align === "center" ? "middle" : el.align === "right" ? "end" : "start";
        const padX = el.bgColor && el.bgColor !== "transparent" ? 1 : 0;
        const tx = el.align === "center" ? el.x + el.w / 2 : el.align === "right" ? el.x + el.w - padX : el.x + padX;
        const lines = wrapTextLines(txt, el.w - padX * 2, fontMm);
        const lineH = fontMm * 1.15;
        const blockH = lines.length * lineH;
        const startY = el.y + (el.h - blockH) / 2 + fontMm * 0.85;

        parts.push(`<g${transform}>`);
        if (el.bgColor && el.bgColor !== "transparent") {
          parts.push(`<rect x="${el.x}" y="${el.y}" width="${el.w}" height="${el.h}" rx="${el.radius || 0}" fill="${esc(el.bgColor)}"/>`);
        }
        lines.forEach((line, idx) => {
          parts.push(
            `<text x="${tx}" y="${startY + idx * lineH}" text-anchor="${anchor}" font-family="${esc(family)}" font-size="${fontMm.toFixed(3)}" font-weight="${esc(el.fontWeight || "700")}" font-style="${el.italic ? "italic" : "normal"}" fill="${esc(el.color || "#000000")}">${esc(line)}</text>`
          );
        });
        parts.push(`</g>`);
      } else if (el.type === "barcode") {
        const val = window.LF_BARCODE.resolveTemplateText(el.value || "{code}", rowData);
        const res = window.LF_BARCODE.createBarcodeSVG(val, {
          format: el.format || rowData.barcodeFormat || "CODE128",
          barWidth: el.barWidth || 1.6,
          displayValue: el.displayValue !== false,
          fontSize: el.fontSize || 11,
          textFont: el.textFont || "mono",
          fgColor: el.fgColor || "#000000",
          bgColor: el.bgColor || "#ffffff",
          margin: el.margin ?? 2
        });
        const vb = res.svg.getAttribute("viewBox") || "0 0 200 80";
        parts.push(
          `<g${transform}><svg x="${el.x}" y="${el.y}" width="${el.w}" height="${el.h}" viewBox="${vb}" preserveAspectRatio="none">${res.svg.innerHTML}</svg></g>`
        );
      } else if (el.type === "qrcode") {
        const val = window.LF_BARCODE.resolveTemplateText(el.value || "{code}", rowData);
        const res = window.LF_BARCODE.createQRSVG(val, {
          fgColor: el.fgColor || "#000000",
          bgColor: el.bgColor || "#ffffff"
        });
        const vb = res.svg.getAttribute("viewBox") || "0 0 33 33";
        parts.push(
          `<g${transform}><svg x="${el.x}" y="${el.y}" width="${el.w}" height="${el.h}" viewBox="${vb}" preserveAspectRatio="xMidYMid meet">${res.svg.innerHTML}</svg></g>`
        );
      } else if (el.type === "line") {
        parts.push(`<rect x="${el.x}" y="${el.y}" width="${el.w}" height="${el.h}" fill="${esc(el.color || "#000000")}"${transform}/>`);
      } else if (el.type === "box") {
        parts.push(
          `<rect x="${el.x}" y="${el.y}" width="${el.w}" height="${el.h}" rx="${el.radius || 0}" fill="${esc(el.bgColor && el.bgColor !== "transparent" ? el.bgColor : "none")}" stroke="${esc(el.color || "#000000")}" stroke-width="${el.borderWidth || 0.35}"${transform}/>`
        );
      } else if (el.type === "image" && el.src) {
        parts.push(
          `<image x="${el.x}" y="${el.y}" width="${el.w}" height="${el.h}" href="${esc(el.src)}" preserveAspectRatio="xMidYMid meet"${transform}/>`
        );
      }
    });

    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}">
${parts.join("\n")}
</svg>`;
  }

  /**
   * Loads an SVG markup string or DataURL into an HTMLImageElement
   */
  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  function svgToDataUrl(svgEl, pxW, pxH) {
    const clone = svgEl.cloneNode(true);
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    clone.setAttribute("width", String(Math.max(10, Math.round(pxW))));
    clone.setAttribute("height", String(Math.max(10, Math.round(pxH))));
    const serialized = new XMLSerializer().serializeToString(clone);
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(serialized);
  }

  function drawRoundedRectPath(ctx, x, y, w, h, r) {
    const radius = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function wrapCanvasText(ctx, text, maxWidth) {
    if (!text) return [""];
    const paragraphs = String(text).split("\n");
    const lines = [];
    paragraphs.forEach((p) => {
      const words = p.split(/\s+/);
      let line = "";
      words.forEach((word) => {
        const test = line ? line + " " + word : word;
        if (ctx.measureText(test).width <= maxWidth || !line) {
          line = test;
        } else {
          lines.push(line);
          line = word;
        }
      });
      if (line) lines.push(line);
    });
    return lines.length ? lines : [""];
  }

  /**
   * Renders a crisp 300-DPI PNG DataURL using native Canvas 2D (full Google Fonts support!)
   */
  async function renderLabelToPNGDataURL(design, rowData, dpi = 300) {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }

    const pxPerMm = dpi / 25.4;
    const pxW = Math.max(60, Math.round(design.widthMm * pxPerMm));
    const pxH = Math.max(40, Math.round(design.heightMm * pxPerMm));

    const canvas = document.createElement("canvas");
    canvas.width = pxW;
    canvas.height = pxH;
    const ctx = canvas.getContext("2d");

    // Background + rounded clip
    const labelRadiusPx = (design.borderRadiusMm || 0) * pxPerMm;
    ctx.save();
    drawRoundedRectPath(ctx, 0, 0, pxW, pxH, labelRadiusPx);
    ctx.fillStyle = design.bgColor || "#ffffff";
    ctx.fill();
    ctx.clip();

    // Draw each visible element
    for (const el of design.elements) {
      if (!el.visible) continue;
      const x = el.x * pxPerMm;
      const y = el.y * pxPerMm;
      const w = el.w * pxPerMm;
      const h = el.h * pxPerMm;

      ctx.save();
      if (el.rotation) {
        ctx.translate(x + w / 2, y + h / 2);
        ctx.rotate((el.rotation * Math.PI) / 180);
        ctx.translate(-(x + w / 2), -(y + h / 2));
      }

      if (el.type === "text") {
        let txt = window.LF_BARCODE.resolveTemplateText(el.text, rowData);
        if (el.uppercase) txt = txt.toUpperCase();

        const hasBg = el.bgColor && el.bgColor !== "transparent";
        if (hasBg) {
          drawRoundedRectPath(ctx, x, y, w, h, (el.radius || 0) * pxPerMm);
          ctx.fillStyle = el.bgColor;
          ctx.fill();
        }

        const fontPt = Number(el.fontSize) || 8;
        const fontPx = fontPt * 0.352778 * pxPerMm;
        const family = window.LF_EDITOR.getFontFamilyCSS(el.fontFamily);
        const style = el.italic ? "italic " : "";
        const weight = el.fontWeight || "700";

        ctx.font = `${style}${weight} ${fontPx}px ${family}`;
        ctx.fillStyle = el.color || "#000000";
        ctx.textBaseline = "middle";
        ctx.textAlign = el.align === "center" ? "center" : el.align === "right" ? "right" : "left";

        const padX = hasBg ? 1 * pxPerMm : 0;
        const maxW = Math.max(4, w - padX * 2);
        const lines = wrapCanvasText(ctx, txt, maxW);
        const lineH = fontPx * 1.15;
        const blockH = lines.length * lineH;
        const startY = y + (h - blockH) / 2 + lineH / 2;
        const tx = el.align === "center" ? x + w / 2 : el.align === "right" ? x + w - padX : x + padX;

        // Clip text inside element bounds
        ctx.beginPath();
        ctx.rect(x, y, w, h);
        ctx.clip();

        lines.forEach((line, idx) => {
          ctx.fillText(line, tx, startY + idx * lineH);
        });
      } else if (el.type === "barcode") {
        const val = window.LF_BARCODE.resolveTemplateText(el.value || "{code}", rowData);
        const res = window.LF_BARCODE.createBarcodeSVG(val, {
          format: el.format || rowData.barcodeFormat || "CODE128",
          barWidth: el.barWidth || 1.6,
          displayValue: el.displayValue !== false,
          fontSize: el.fontSize || 11,
          textFont: el.textFont || "mono",
          fgColor: el.fgColor || "#000000",
          bgColor: el.bgColor || "#ffffff",
          margin: el.margin ?? 2
        });
        const img = await loadImage(svgToDataUrl(res.svg, w, h));
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(img, x, y, w, h);
      } else if (el.type === "qrcode") {
        const val = window.LF_BARCODE.resolveTemplateText(el.value || "{code}", rowData);
        const res = window.LF_BARCODE.createQRSVG(val, {
          fgColor: el.fgColor || "#000000",
          bgColor: el.bgColor || "#ffffff"
        });
        const img = await loadImage(svgToDataUrl(res.svg, w, h));
        ctx.imageSmoothingEnabled = false;
        const sq = Math.min(w, h);
        ctx.drawImage(img, x + (w - sq) / 2, y + (h - sq) / 2, sq, sq);
      } else if (el.type === "line") {
        ctx.fillStyle = el.color || "#000000";
        ctx.fillRect(x, y, w, h);
      } else if (el.type === "box") {
        drawRoundedRectPath(ctx, x, y, w, h, (el.radius || 0) * pxPerMm);
        if (el.bgColor && el.bgColor !== "transparent") {
          ctx.fillStyle = el.bgColor;
          ctx.fill();
        }
        ctx.strokeStyle = el.color || "#000000";
        ctx.lineWidth = Math.max(1, (el.borderWidth || 0.35) * pxPerMm);
        ctx.stroke();
      } else if (el.type === "image" && el.src) {
        try {
          const img = await loadImage(el.src);
          const ratio = Math.min(w / img.width, h / img.height);
          const dw = img.width * ratio;
          const dh = img.height * ratio;
          ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
        } catch (_) {}
      }

      ctx.restore();
    }

    ctx.restore();

    // Outer border if enabled
    if (design.borderEnabled) {
      const bwPx = Math.max(1, (design.borderWidthMm || 0.3) * pxPerMm);
      drawRoundedRectPath(ctx, bwPx / 2, bwPx / 2, pxW - bwPx, pxH - bwPx, labelRadiusPx);
      ctx.strokeStyle = design.borderColor || "#000000";
      ctx.lineWidth = bwPx;
      ctx.stroke();
    }

    return canvas.toDataURL("image/png");
  }

  async function downloadSVG(design, rowData) {
    const svgStr = buildLabelSVGString(design, rowData);
    const blob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
    triggerDownload(blob, `label-${sanitizeFile(rowData.code || "design")}.svg`);
  }

  async function downloadPNG(design, rowData, dpi = 300) {
    const dataUrl = await renderLabelToPNGDataURL(design, rowData, dpi);
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `label-${sanitizeFile(rowData.code || "design")}-${dpi}dpi.png`;
    a.click();
  }

  /**
   * Exports exact-millimeter Print-Ready Multi-Page PDF using jsPDF (Thermal Roll or A4/Letter Sheet)
   */
  async function downloadPDF(design, sheetCfg, labelsList, onProgress) {
    if (!window.jspdf || !window.jspdf.jsPDF) {
      throw new Error("PDF engine is still loading. Please try again.");
    }
    const { jsPDF } = window.jspdf;
    const dpi = labelsList.length > 60 ? 203 : 300;
    const cache = new Map();

    async function getLabelPng(rowData) {
      const key = JSON.stringify(rowData);
      if (cache.has(key)) return cache.get(key);
      const png = await renderLabelToPNGDataURL(design, rowData, dpi);
      cache.set(key, png);
      return png;
    }

    if (design.printMode === "thermal") {
      const w = design.widthMm;
      const h = design.heightMm;
      const orientation = w >= h ? "l" : "p";
      const doc = new jsPDF({ orientation, unit: "mm", format: [w, h], compress: true });

      for (let i = 0; i < labelsList.length; i++) {
        if (i > 0) doc.addPage([w, h], orientation);
        const png = await getLabelPng(labelsList[i]);
        doc.addImage(png, "PNG", 0, 0, w, h, undefined, "FAST");
        if (onProgress) onProgress(i + 1, labelsList.length);
      }

      doc.save(`barcodes-thermal-${w}x${h}mm-${labelsList.length}pcs.pdf`);
    } else {
      const s = sheetCfg;
      const orientation = s.pageW >= s.pageH ? "l" : "p";
      const doc = new jsPDF({ orientation, unit: "mm", format: [s.pageW, s.pageH], compress: true });
      const perPage = Math.max(1, s.cols * s.rows);
      const skip = Math.max(0, Math.min(perPage - 1, parseInt(s.skipSlots, 10) || 0));
      const { slotW, slotH } = window.LF_EDITOR.computeSheetSlotSize(s);
      const slotted = Array(skip).fill(null).concat(labelsList);
      const totalPages = Math.ceil(slotted.length / perPage);

      for (let p = 0; p < totalPages; p++) {
        if (p > 0) doc.addPage([s.pageW, s.pageH], orientation);

        for (let idx = 0; idx < perPage; idx++) {
          const rowData = slotted[p * perPage + idx];
          if (!rowData) continue;

          const r = Math.floor(idx / s.cols);
          const c = idx % s.cols;
          const left = s.marginLeft + c * (slotW + s.gapX);
          const top = s.marginTop + r * (slotH + s.gapY);

          const png = await getLabelPng(rowData);
          doc.addImage(png, "PNG", left, top, slotW, slotH, undefined, "FAST");

          if (s.cutGuides) {
            doc.setDrawColor(200, 200, 200);
            doc.setLineWidth(0.15);
            doc.rect(left, top, slotW, slotH);
          }
        }
        if (onProgress) onProgress(p + 1, totalPages);
      }

      doc.save(`barcodes-sheet-${s.cols}x${s.rows}-${labelsList.length}pcs.pdf`);
    }
  }

  function wrapTextLines(text, maxWidthMm, fontMm) {
    if (!text) return [""];
    const approxCharMm = fontMm * 0.54;
    const maxChars = Math.max(4, Math.floor(maxWidthMm / approxCharMm));
    const paragraphs = String(text).split("\n");
    const out = [];
    paragraphs.forEach((p) => {
      const words = p.split(/\s+/);
      let line = "";
      words.forEach((w) => {
        if (!line) {
          line = w;
        } else if ((line + " " + w).length <= maxChars) {
          line += " " + w;
        } else {
          out.push(line);
          line = w;
        }
      });
      if (line) out.push(line);
    });
    return out.length ? out : [""];
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function sanitizeFile(str) {
    return String(str).replace(/[^a-zA-Z0-9_-]+/g, "_").slice(0, 40) || "label";
  }

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return {
    printLabels,
    downloadSVG,
    downloadPNG,
    downloadPDF
  };
})();
