/**
 * QuickBarcode — Vector Barcode & QR Rendering + Scannability Analyzer
 */
window.LF_BARCODE = (function () {
  function calcEanCheckDigit(digits) {
    let sum = 0;
    const len = digits.length;
    for (let i = 0; i < len; i++) {
      const n = parseInt(digits[len - 1 - i], 10);
      sum += i % 2 === 0 ? n * 3 : n;
    }
    return String((10 - (sum % 10)) % 10);
  }

  /**
   * Normalizes & validates barcode input gently, auto-computing check digits for EAN/UPC/ITF14
   */
  function normalizeBarcodeValue(rawValue, format) {
    const val = String(rawValue ?? "").trim();
    if (!val) {
      return { value: "12345678", valid: false, warning: "Barcode value is empty" };
    }

    if (format === "EAN13") {
      const digits = val.replace(/\D/g, "");
      if (digits.length === 12) {
        return { value: digits + calcEanCheckDigit(digits), valid: true, note: "Check digit auto-calculated" };
      }
      if (digits.length === 13) {
        const expected = calcEanCheckDigit(digits.slice(0, 12));
        if (digits[12] !== expected) {
          return {
            value: digits.slice(0, 12) + expected,
            valid: true,
            warning: `Adjusted check digit to ${expected} for valid EAN-13`
          };
        }
        return { value: digits, valid: true };
      }
      return { value: val, valid: false, error: "EAN-13 requires 12 or 13 digits" };
    }

    if (format === "EAN8") {
      const digits = val.replace(/\D/g, "");
      if (digits.length === 7) {
        return { value: digits + calcEanCheckDigit(digits), valid: true, note: "Check digit auto-calculated" };
      }
      if (digits.length === 8) {
        const expected = calcEanCheckDigit(digits.slice(0, 7));
        if (digits[7] !== expected) {
          return { value: digits.slice(0, 7) + expected, valid: true, warning: `Adjusted check digit to ${expected}` };
        }
        return { value: digits, valid: true };
      }
      return { value: val, valid: false, error: "EAN-8 requires 7 or 8 digits" };
    }

    if (format === "UPC") {
      const digits = val.replace(/\D/g, "");
      if (digits.length === 11) {
        return { value: digits + calcEanCheckDigit(digits), valid: true, note: "Check digit auto-calculated" };
      }
      if (digits.length === 12) {
        const expected = calcEanCheckDigit(digits.slice(0, 11));
        if (digits[11] !== expected) {
          return { value: digits.slice(0, 11) + expected, valid: true, warning: `Adjusted check digit to ${expected}` };
        }
        return { value: digits, valid: true };
      }
      return { value: val, valid: false, error: "UPC-A requires 11 or 12 digits" };
    }

    if (format === "ITF14") {
      const digits = val.replace(/\D/g, "");
      if (digits.length === 13) {
        return { value: digits + calcEanCheckDigit(digits), valid: true };
      }
      if (digits.length === 14) {
        return { value: digits, valid: true };
      }
      return { value: val, valid: false, error: "ITF-14 requires 13 or 14 digits" };
    }

    if (format === "pharmacode") {
      const n = parseInt(val.replace(/\D/g, ""), 10);
      if (isNaN(n) || n < 3 || n > 131070) {
        return { value: val, valid: false, error: "Pharmacode must be a number between 3 and 131070" };
      }
      return { value: String(n), valid: true };
    }

    if (format === "MSI") {
      if (!/^\d+$/.test(val)) {
        return { value: val, valid: false, error: "MSI only supports numeric digits (0-9)" };
      }
      return { value: val, valid: true };
    }

    if (format === "CODE39") {
      const upper = val.toUpperCase();
      if (!/^[0-9A-Z\-. $/+%]+$/.test(upper)) {
        return { value: upper, valid: false, error: "Code 39 allows A-Z, 0-9, and - . $ / + % space" };
      }
      return { value: upper, valid: true };
    }

    if (format === "codabar") {
      if (!/^[A-Da-d]?[0-9\-$:/.+]+[A-Da-d]?$/.test(val)) {
        return { value: val, valid: false, error: "Codabar allows 0-9, -$:/+. and optional A-D start/stop" };
      }
      return { value: val.toUpperCase(), valid: true };
    }

    return { value: val, valid: true };
  }

  /**
   * Renders a crisp, resolution-independent SVG barcode element
   */
  function createBarcodeSVG(value, options = {}) {
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    const format = options.format || "CODE128";
    const norm = normalizeBarcodeValue(value, format);

    if (!norm.valid) {
      svg.setAttribute("viewBox", "0 0 220 60");
      svg.innerHTML = `<rect width="220" height="60" fill="#fef2f2" stroke="#fca5a5" stroke-width="2" rx="4"/>
        <text x="110" y="26" text-anchor="middle" fill="#b91c1c" font-family="sans-serif" font-size="11" font-weight="700">Invalid ${escapeXml(format)}</text>
        <text x="110" y="44" text-anchor="middle" fill="#dc2626" font-family="sans-serif" font-size="9">${escapeXml(norm.error || "Check input format")}</text>`;
      return { svg, valid: false, error: norm.error || "Invalid barcode value", normalizedValue: norm.value };
    }

    try {
      const fontSpec = options.textFont && window.LF_PRESETS
        ? window.LF_PRESETS.getFontSpec(options.textFont).family
        : '"JetBrains Mono", "Courier New", monospace';

      window.JsBarcode(svg, norm.value, {
        format: format,
        width: Math.max(1, Number(options.barWidth) || 1.6),
        height: 70,
        displayValue: options.displayValue !== false,
        fontSize: Math.max(8, Number(options.fontSize) || 12),
        font: fontSpec,
        fontOptions: "bold",
        textMargin: 2,
        margin: Math.max(0, Number(options.margin ?? 2)),
        background: options.bgColor || "#ffffff",
        lineColor: options.fgColor || "#000000"
      });

      const w = parseFloat(svg.getAttribute("width")) || 200;
      const h = parseFloat(svg.getAttribute("height")) || 80;
      svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
      svg.removeAttribute("width");
      svg.removeAttribute("height");
      svg.setAttribute("preserveAspectRatio", "none");

      return {
        svg,
        valid: true,
        warning: norm.warning,
        note: norm.note,
        intrinsicWidth: w,
        intrinsicHeight: h,
        normalizedValue: norm.value
      };
    } catch (err) {
      svg.setAttribute("viewBox", "0 0 220 60");
      svg.innerHTML = `<rect width="220" height="60" fill="#fef2f2" stroke="#fca5a5" stroke-width="2" rx="4"/>
        <text x="110" y="34" text-anchor="middle" fill="#b91c1c" font-family="sans-serif" font-size="10" font-weight="700">${escapeXml(err.message || "Barcode error")}</text>`;
      return { svg, valid: false, error: err.message || "Encoding error", normalizedValue: norm.value };
    }
  }

  /**
   * Renders a crisp vector SVG QR Code using qrcode-generator
   */
  function createQRSVG(value, options = {}) {
    const svgNS = "http://www.w3.org/2000/svg";
    const text = String(value ?? "").trim() || "https://quickbarcode.netlify.app";
    const fg = options.fgColor || "#000000";
    const bg = options.bgColor || "#ffffff";

    try {
      const qr = window.qrcode(0, "M");
      qr.addData(text);
      qr.make();
      const count = qr.getModuleCount();
      const quiet = 2;
      const size = count + quiet * 2;
      let paths = "";
      for (let r = 0; r < count; r++) {
        for (let c = 0; c < count; c++) {
          if (qr.isDark(r, c)) {
            paths += `M${c + quiet},${r + quiet}h1v1h-1z`;
          }
        }
      }
      const svg = document.createElementNS(svgNS, "svg");
      svg.setAttribute("viewBox", `0 0 ${size} ${size}`);
      svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
      svg.innerHTML = `<rect width="${size}" height="${size}" fill="${escapeXml(bg)}"/><path d="${paths}" fill="${escapeXml(fg)}"/>`;
      return { svg, valid: true, modules: count };
    } catch (err) {
      const svg = document.createElementNS(svgNS, "svg");
      svg.setAttribute("viewBox", "0 0 100 100");
      svg.innerHTML = `<rect width="100" height="100" fill="#fef2f2"/><text x="50" y="54" text-anchor="middle" fill="#b91c1c" font-size="10">QR Error</text>`;
      return { svg, valid: false, error: err.message };
    }
  }

  /**
   * Evaluates physical contrast & minimum bar thickness for real-world laser/camera scanners
   */
  function evaluateScannability(design, renderedMeta) {
    const issues = [];
    const warnings = [];

    const barcodes = design.elements.filter((el) => el.visible && el.type === "barcode");
    const qrs = design.elements.filter((el) => el.visible && el.type === "qrcode");

    if (barcodes.length === 0 && qrs.length === 0) {
      return { status: "warn", label: "No barcode or QR on label", detail: "Add a barcode or QR element from the right panel." };
    }

    for (const el of barcodes) {
      const meta = renderedMeta[el.id];
      if (meta && !meta.valid) {
        issues.push(meta.error || "Invalid barcode format");
        continue;
      }
      if (meta && meta.warning) {
        warnings.push(meta.warning);
      }
      if (el.w < 18) {
        warnings.push("Barcode width is very narrow (<18mm) — test with your scanner.");
      }
      if (el.h < 8) {
        warnings.push("Barcode height is short (<8mm) — may be harder for laser scanners.");
      }
      if (contrastRatio(el.fgColor || "#000000", el.bgColor || "#ffffff") < 4.5) {
        warnings.push("Low barcode contrast — dark bars on white background scan best.");
      }
      if (el.x < 1 || el.y < 0.8 || el.x + el.w > design.widthMm - 1) {
        warnings.push("Barcode is close to label edge — keep ≥1.5mm quiet zone.");
      }
    }

    for (const el of qrs) {
      if (Math.min(el.w, el.h) < 10) {
        warnings.push("QR code is smaller than 10mm — may require close-up camera scan.");
      }
    }

    if (issues.length > 0) {
      return { status: "error", label: issues[0], detail: issues.join(" • ") };
    }
    if (warnings.length > 0) {
      return { status: "warn", label: "Scannable with caution", detail: warnings[0] };
    }
    return { status: "good", label: "Scanner-Ready (High Crispness)", detail: "Vector SVG bars, strong contrast & healthy quiet zone." };
  }

  function hexToLuminance(hex) {
    const clean = String(hex || "#000000").replace("#", "");
    const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean.padEnd(6, "0");
    const rgb = [0, 2, 4].map((i) => {
      const v = parseInt(full.slice(i, i + 2), 16) / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  }

  function contrastRatio(hex1, hex2) {
    const l1 = hexToLuminance(hex1);
    const l2 = hexToLuminance(hex2);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }

  function escapeXml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /**
   * Resolves dynamic template placeholders like {code}, {title}, {price}, {currency}, {subtitle}, {brand}
   */
  function resolveTemplateText(template, rowData) {
    const str = String(template ?? "");
    return str.replace(/\{(\w+)\}/g, (_, key) => {
      return rowData[key] !== undefined && rowData[key] !== null ? String(rowData[key]) : "";
    });
  }

  return {
    normalizeBarcodeValue,
    createBarcodeSVG,
    createQRSVG,
    evaluateScannability,
    resolveTemplateText
  };
})();
