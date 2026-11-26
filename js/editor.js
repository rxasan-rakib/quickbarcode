/**
 * QuickBarcode — Interactive Visual Label Editor & Exact-Scale DOM Renderer
 * All element coordinates (x, y, w, h) are in exact millimeters (mm).
 */
window.LF_EDITOR = (function () {
  function getFontFamilyCSS(fontId) {
    if (window.LF_PRESETS && typeof window.LF_PRESETS.getFontSpec === "function") {
      return window.LF_PRESETS.getFontSpec(fontId).family;
    }
    return '"Inter", Arial, sans-serif';
  }

  /**
   * Renders a complete label into a target DOM container at scale (pxPerMm) or in exact CSS mm units (for printing).
   * Returns metadata map of barcode/QR render states for scannability evaluation.
   */
  function renderLabelContent(container, design, rowData, options = {}) {
    const useMm = options.useMm === true;
    const scale = options.pxPerMm || 4;
    const interactive = options.interactive === true;
    const selectedId = options.selectedId || null;

    container.innerHTML = "";
    container.style.backgroundColor = design.bgColor || "#ffffff";
    container.style.borderRadius = useMm
      ? `${design.borderRadiusMm || 0}mm`
      : `${(design.borderRadiusMm || 0) * scale}px`;

    if (design.borderEnabled) {
      const bw = design.borderWidthMm || 0.3;
      container.style.border = useMm
        ? `${bw}mm solid ${design.borderColor || "#000000"}`
        : `${Math.max(1, bw * scale)}px solid ${design.borderColor || "#000000"}`;
    } else {
      container.style.border = "none";
    }

    const renderedMeta = {};

    design.elements.forEach((el) => {
      if (!el.visible) return;

      const node = document.createElement("div");
      node.className = interactive ? "canvas-el" : "print-el";
      if (interactive && el.id === selectedId) {
        node.classList.add("selected");
      }
      node.dataset.elId = el.id;

      node.style.left = useMm ? `${el.x}mm` : `${el.x * scale}px`;
      node.style.top = useMm ? `${el.y}mm` : `${el.y * scale}px`;
      node.style.width = useMm ? `${el.w}mm` : `${el.w * scale}px`;
      node.style.height = useMm ? `${el.h}mm` : `${el.h * scale}px`;
      if (el.rotation) {
        node.style.transform = `rotate(${el.rotation}deg)`;
        node.style.transformOrigin = "center center";
      }

      const content = document.createElement("div");
      content.className = "canvas-el-content";
      if (!interactive) {
        content.style.width = "100%";
        content.style.height = "100%";
        content.style.display = "flex";
        content.style.alignItems = "center";
        content.style.overflow = "hidden";
      }

      if (el.type === "text") {
        const resolved = window.LF_BARCODE.resolveTemplateText(el.text, rowData);
        const fontPt = Number(el.fontSize) || 8;
        // 1pt = 0.352778mm
        const fontMm = fontPt * 0.352778;
        content.style.fontFamily = getFontFamilyCSS(el.fontFamily);
        content.style.fontSize = useMm ? `${fontPt}pt` : `${fontMm * scale}px`;
        content.style.fontWeight = el.fontWeight || "700";
        content.style.fontStyle = el.italic ? "italic" : "normal";
        content.style.textTransform = el.uppercase ? "uppercase" : "none";
        content.style.letterSpacing = el.letterSpacing ? `${el.letterSpacing}em` : "normal";
        content.style.color = el.color || "#000000";
        content.style.backgroundColor = el.bgColor && el.bgColor !== "transparent" ? el.bgColor : "transparent";
        content.style.borderRadius = useMm ? `${el.radius || 0}mm` : `${(el.radius || 0) * scale}px`;
        content.style.padding = el.bgColor && el.bgColor !== "transparent"
          ? (useMm ? "0.4mm 1mm" : `${0.4 * scale}px ${1 * scale}px`)
          : "0";
        content.style.lineHeight = "1.15";
        content.style.whiteSpace = "pre-wrap";
        content.style.wordBreak = "break-word";
        content.style.justifyContent =
          el.align === "center" ? "center" : el.align === "right" ? "flex-end" : "flex-start";
        content.style.textAlign = el.align || "left";
        content.textContent = resolved;
      } else if (el.type === "barcode") {
        const resolvedVal = window.LF_BARCODE.resolveTemplateText(el.value || "{code}", rowData);
        const fmt = el.format || rowData.barcodeFormat || "CODE128";
        const res = window.LF_BARCODE.createBarcodeSVG(resolvedVal, {
          format: fmt,
          barWidth: el.barWidth || 1.6,
          displayValue: el.displayValue !== false,
          fontSize: el.fontSize || 11,
          textFont: el.textFont || "mono",
          fgColor: el.fgColor || "#000000",
          bgColor: el.bgColor || "#ffffff",
          margin: el.margin ?? 2
        });
        renderedMeta[el.id] = res;
        content.appendChild(res.svg);
      } else if (el.type === "qrcode") {
        const resolvedVal = window.LF_BARCODE.resolveTemplateText(el.value || "{code}", rowData);
        const res = window.LF_BARCODE.createQRSVG(resolvedVal, {
          fgColor: el.fgColor || "#000000",
          bgColor: el.bgColor || "#ffffff"
        });
        renderedMeta[el.id] = res;
        content.appendChild(res.svg);
      } else if (el.type === "line") {
        content.style.backgroundColor = el.color || "#000000";
      } else if (el.type === "box") {
        content.style.backgroundColor = el.bgColor && el.bgColor !== "transparent" ? el.bgColor : "transparent";
        const bw = el.borderWidth || 0.35;
        content.style.border = useMm
          ? `${bw}mm solid ${el.color || "#000000"}`
          : `${Math.max(1, bw * scale)}px solid ${el.color || "#000000"}`;
        content.style.borderRadius = useMm ? `${el.radius || 0}mm` : `${(el.radius || 0) * scale}px`;
      } else if (el.type === "image") {
        if (el.src) {
          const img = document.createElement("img");
          img.src = el.src;
          img.alt = el.label || "Logo";
          content.appendChild(img);
        } else {
          content.style.border = "1px dashed #94a3b8";
          content.style.justifyContent = "center";
          content.style.fontSize = "10px";
          content.style.color = "#64748b";
          content.textContent = "Logo";
        }
      }

      node.appendChild(content);

      if (interactive) {
        ["nw", "ne", "sw", "se", "e", "s"].forEach((dir) => {
          const handle = document.createElement("div");
          handle.className = `resize-handle ${dir}`;
          handle.dataset.handle = dir;
          node.appendChild(handle);
        });
      }

      container.appendChild(node);
    });

    return renderedMeta;
  }

  /**
   * Proportionally scales all element positions & sizes when user resizes the label dimensions
   */
  function scaleElementsToNewSize(design, newW, newH) {
    const oldW = design.widthMm || 50;
    const oldH = design.heightMm || 30;
    if (oldW <= 0 || oldH <= 0) return;
    const rx = newW / oldW;
    const ry = newH / oldH;
    const rAvg = Math.sqrt(rx * ry);

    design.elements.forEach((el) => {
      el.x = roundMm(el.x * rx);
      el.y = roundMm(el.y * ry);
      el.w = roundMm(Math.max(2, el.w * rx));
      el.h = roundMm(Math.max(el.type === "line" ? 0.3 : 2, el.h * ry));
      if (el.type === "text" && el.fontSize) {
        el.fontSize = Math.max(4.5, Math.min(48, roundMm(el.fontSize * rAvg)));
      }
      if (el.type === "qrcode") {
        const sq = roundMm(Math.min(el.w, el.h));
        el.w = sq;
        el.h = sq;
      }
    });
    design.widthMm = roundMm(newW);
    design.heightMm = roundMm(newH);
  }

  /**
   * Computes individual sticker slot width & height from A4/Letter sheet configuration
   */
  function computeSheetSlotSize(sheet) {
    const usableW = sheet.pageW - sheet.marginLeft - sheet.marginRight - sheet.gapX * (sheet.cols - 1);
    const usableH = sheet.pageH - sheet.marginTop - sheet.marginBottom - sheet.gapY * (sheet.rows - 1);
    return {
      slotW: roundMm(Math.max(10, usableW / Math.max(1, sheet.cols))),
      slotH: roundMm(Math.max(8, usableH / Math.max(1, sheet.rows)))
    };
  }

  function roundMm(n) {
    return Math.round(Number(n) * 100) / 100;
  }

  /**
   * Attaches pointer drag & resize handlers to the interactive label canvas
   */
  function attachCanvasInteractions(canvasEl, getState, callbacks) {
    let activeOp = null;

    canvasEl.addEventListener("pointerdown", (e) => {
      const state = getState();
      const handleEl = e.target.closest(".resize-handle");
      const elNode = e.target.closest(".canvas-el");

      if (!elNode) {
        callbacks.onSelect(null);
        return;
      }

      const id = elNode.dataset.elId;
      callbacks.onSelect(id);

      const elObj = state.design.elements.find((item) => item.id === id);
      if (!elObj) return;

      e.preventDefault();
      elNode.setPointerCapture(e.pointerId);

      activeOp = {
        mode: handleEl ? "resize" : "drag",
        handle: handleEl ? handleEl.dataset.handle : null,
        elId: id,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        orig: { x: elObj.x, y: elObj.y, w: elObj.w, h: elObj.h },
        scale: state.pxPerMm,
        snap: state.snapToGrid ? 0.5 : 0.1,
        moved: false
      };
    });

    canvasEl.addEventListener("pointermove", (e) => {
      if (!activeOp) return;
      const state = getState();
      const elObj = state.design.elements.find((item) => item.id === activeOp.elId);
      if (!elObj) return;

      const dxMm = (e.clientX - activeOp.startX) / activeOp.scale;
      const dyMm = (e.clientY - activeOp.startY) / activeOp.scale;
      if (Math.abs(dxMm) > 0.1 || Math.abs(dyMm) > 0.1) {
        activeOp.moved = true;
      }

      const snap = (v) => Math.round(v / activeOp.snap) * activeOp.snap;
      const maxW = state.design.widthMm;
      const maxH = state.design.heightMm;

      if (activeOp.mode === "drag") {
        elObj.x = roundMm(Math.max(0, Math.min(maxW - elObj.w, snap(activeOp.orig.x + dxMm))));
        elObj.y = roundMm(Math.max(0, Math.min(maxH - elObj.h, snap(activeOp.orig.y + dyMm))));
      } else {
        const h = activeOp.handle;
        let { x, y, w, h: height } = activeOp.orig;
        const minSize = elObj.type === "line" ? 0.3 : 3;

        if (h.includes("e")) w = Math.max(minSize, Math.min(maxW - x, snap(activeOp.orig.w + dxMm)));
        if (h.includes("s")) height = Math.max(minSize, Math.min(maxH - y, snap(activeOp.orig.h + dyMm)));
        if (h.includes("w")) {
          const newX = Math.max(0, Math.min(activeOp.orig.x + activeOp.orig.w - minSize, snap(activeOp.orig.x + dxMm)));
          w = activeOp.orig.w + (activeOp.orig.x - newX);
          x = newX;
        }
        if (h.includes("n")) {
          const newY = Math.max(0, Math.min(activeOp.orig.y + activeOp.orig.h - minSize, snap(activeOp.orig.y + dyMm)));
          height = activeOp.orig.h + (activeOp.orig.y - newY);
          y = newY;
        }

        if (elObj.type === "qrcode") {
          const sq = Math.max(6, Math.min(w, height));
          w = sq;
          height = sq;
        }

        elObj.x = roundMm(x);
        elObj.y = roundMm(y);
        elObj.w = roundMm(w);
        elObj.h = roundMm(height);
      }

      callbacks.onLiveUpdate();
    });

    const finishOp = () => {
      if (!activeOp) return;
      const didMove = activeOp.moved;
      activeOp = null;
      if (didMove) {
        callbacks.onCommitHistory();
      }
    };

    canvasEl.addEventListener("pointerup", finishOp);
    canvasEl.addEventListener("pointercancel", finishOp);
  }

  return {
    getFontFamilyCSS,
    renderLabelContent,
    scaleElementsToNewSize,
    computeSheetSlotSize,
    roundMm,
    attachCanvasInteractions
  };
})();
