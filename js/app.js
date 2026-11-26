/**
 * QuickBarcode — Main Application Controller
 * Manages Studio state, Undo/Redo, Saved Designs (localStorage), Batch Preview, Theme & Exports
 */
(function () {
  const STORAGE_SAVED_KEY = "quickbarcode_saved_designs_v1";
  const STORAGE_LAST_KEY = "quickbarcode_autosave_v1";

  const templates = window.LF_PRESETS.createStarterTemplates();

  // Application State
  const state = {
    design: deepClone(templates[0]),
    sheet: {
      presetId: "a4-3x8",
      pageW: 210,
      pageH: 297,
      cols: 3,
      rows: 8,
      marginTop: 0.5,
      marginBottom: 0.5,
      marginLeft: 0,
      marginRight: 0,
      gapX: 0,
      gapY: 0,
      skipSlots: 0,
      cutGuides: false
    },
    batch: {
      mode: "single", // single | sequence | csv
      singleCopies: 1,
      previewIndex: 0,
      sequence: {
        prefix: "SKU-2026-",
        start: 1,
        count: 12,
        step: 1,
        pad: 4,
        suffix: "",
        copies: 1
      },
      csvText: window.LF_BATCH.getSampleCSV()
    },
    unit: "mm", // mm | cm | in
    zoom: 1,
    pxPerMm: 6,
    viewMode: "editor", // editor | sheet-preview
    showGrid: true,
    showSafeZone: true,
    snapToGrid: true,
    selectedElementId: "el-barcode",
    history: [],
    historyIndex: -1
  };

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function unitFactor() {
    if (state.unit === "cm") return 10;
    if (state.unit === "in") return 25.4;
    return 1;
  }

  function fromMm(mm) {
    const val = mm / unitFactor();
    return state.unit === "in" ? Number(val.toFixed(3)) : Number(val.toFixed(2));
  }

  function toMm(val) {
    return window.LF_EDITOR.roundMm((parseFloat(val) || 0) * unitFactor());
  }

  function pushHistory() {
    const snap = JSON.stringify({ design: state.design, sheet: state.sheet });
    if (state.history[state.historyIndex] === snap) return;
    state.history = state.history.slice(0, state.historyIndex + 1);
    state.history.push(snap);
    if (state.history.length > 40) state.history.shift();
    state.historyIndex = state.history.length - 1;
    updateUndoRedoButtons();
    try {
      localStorage.setItem(STORAGE_LAST_KEY, snap);
    } catch (_) {}
  }

  function undo() {
    if (state.historyIndex <= 0) return;
    state.historyIndex--;
    const parsed = JSON.parse(state.history[state.historyIndex]);
    state.design = parsed.design;
    state.sheet = parsed.sheet;
    syncAllInputsFromState();
    renderAll();
    updateUndoRedoButtons();
    showToast("Undone");
  }

  function redo() {
    if (state.historyIndex >= state.history.length - 1) return;
    state.historyIndex++;
    const parsed = JSON.parse(state.history[state.historyIndex]);
    state.design = parsed.design;
    state.sheet = parsed.sheet;
    syncAllInputsFromState();
    renderAll();
    updateUndoRedoButtons();
    showToast("Redone");
  }

  function updateUndoRedoButtons() {
    const u = document.getElementById("btn-undo");
    const r = document.getElementById("btn-redo");
    if (u) u.disabled = state.historyIndex <= 0;
    if (r) r.disabled = state.historyIndex >= state.history.length - 1;
  }

  function showToast(msg) {
    const wrap = document.getElementById("toast-container");
    if (!wrap) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    wrap.appendChild(el);
    requestAnimationFrame(() => el.classList.add("show"));
    setTimeout(() => {
      el.classList.remove("show");
      setTimeout(() => el.remove(), 220);
    }, 2400);
  }

  function getActivePreviewRow() {
    if (state.batch.mode === "single") return state.design.data;
    const list =
      state.batch.mode === "sequence"
        ? window.LF_BATCH.generateSequence(state.batch.sequence, state.design.data)
        : window.LF_BATCH.parseCSV(state.batch.csvText, state.design.data);
    if (list.length === 0) return state.design.data;
    const idx = Math.max(0, Math.min(list.length - 1, state.batch.previewIndex));
    return list[idx];
  }

  /* ---------- Render Canvas & Sheet Preview ---------- */
  function renderCanvas() {
    const stage = document.getElementById("canvas-stage");
    const editorWrap = document.getElementById("label-viewport-wrap");
    const canvasEl = document.getElementById("label-canvas");
    const sheetWrap = document.getElementById("sheet-preview-wrap");
    if (!stage || !canvasEl) return;

    const rowData = getActivePreviewRow();

    if (state.viewMode === "sheet-preview") {
      editorWrap.style.display = "none";
      sheetWrap.style.display = "block";
      renderSheetPreview(sheetWrap);
      return;
    }

    editorWrap.style.display = "inline-block";
    sheetWrap.style.display = "none";

    // Auto-calculate comfortable base scale so label fits cleanly inside stage on both Desktop & Mobile
    const isMobile = window.innerWidth <= 760;
    const padX = isMobile ? 54 : 90;
    const stageW = Math.max(180, stage.clientWidth - padX);
    const stageH = isMobile
      ? Math.max(170, Math.min(270, window.innerHeight * 0.35))
      : Math.max(300, stage.clientHeight - 90);
    const baseScale = Math.min(stageW / state.design.widthMm, stageH / state.design.heightMm, isMobile ? 6.5 : 9.5);
    const pxPerMm = Math.max(1.4, baseScale * state.zoom);
    state.pxPerMm = pxPerMm;

    const pxW = state.design.widthMm * pxPerMm;
    const pxH = state.design.heightMm * pxPerMm;

    canvasEl.style.width = `${pxW}px`;
    canvasEl.style.height = `${pxH}px`;
    canvasEl.style.setProperty("--grid-step-px", `${2 * pxPerMm}px`);
    canvasEl.style.setProperty("--safe-inset-px", `${1.5 * pxPerMm}px`);
    canvasEl.classList.toggle("show-grid", state.showGrid);
    canvasEl.classList.toggle("show-safe", state.showSafeZone);

    // Update Rulers
    const rTop = document.getElementById("ruler-top");
    const rLeft = document.getElementById("ruler-left");
    if (rTop) {
      rTop.innerHTML = `<span>0</span><span>${fromMm(state.design.widthMm / 2)}${state.unit}</span><span>${fromMm(state.design.widthMm)}${state.unit}</span>`;
    }
    if (rLeft) {
      rLeft.innerHTML = `<span>0</span><span>${fromMm(state.design.heightMm / 2)}</span><span>${fromMm(state.design.heightMm)}</span>`;
    }

    const renderedMeta = window.LF_EDITOR.renderLabelContent(canvasEl, state.design, rowData, {
      useMm: false,
      pxPerMm,
      interactive: true,
      selectedId: state.selectedElementId
    });

    // Update Scannability Quality Indicator
    const qual = window.LF_BARCODE.evaluateScannability(state.design, renderedMeta);
    const pill = document.getElementById("quality-pill");
    if (pill) {
      pill.className = `quality-pill ${qual.status}`;
      const icon = qual.status === "good" ? "●" : qual.status === "warn" ? "▲" : "✕";
      pill.textContent = `${icon} ${qual.label}`;
      pill.title = qual.detail;
    }

    // Update live label count summary on Print button
    const expanded = window.LF_BATCH.expandLabels(state.design, state.batch);
    const countBadge = document.getElementById("print-count-badge");
    if (countBadge) {
      countBadge.textContent = `${expanded.length} label${expanded.length === 1 ? "" : "s"}`;
    }
    const dimBadge = document.getElementById("canvas-dim-badge");
    if (dimBadge) {
      const modeTxt = state.design.printMode === "thermal" ? "Thermal Roll" : `Sheet ${state.sheet.cols}×${state.sheet.rows}`;
      dimBadge.textContent = `${fromMm(state.design.widthMm)} × ${fromMm(state.design.heightMm)} ${state.unit} • ${modeTxt}`;
    }
  }

  function renderSheetPreview(container) {
    container.innerHTML = "";
    const labels = window.LF_BATCH.expandLabels(state.design, state.batch);

    if (state.design.printMode === "thermal") {
      const note = document.createElement("div");
      note.style.cssText = "text-align:center;font-size:12px;color:var(--text-muted);margin-bottom:10px;";
      note.textContent = `Thermal Roll Preview — Showing first ${Math.min(6, labels.length)} of ${labels.length} labels (${state.design.widthMm}×${state.design.heightMm}mm each)`;
      container.appendChild(note);

      const stack = document.createElement("div");
      stack.style.cssText = "display:flex;flex-wrap:wrap;gap:12px;justify-content:center;max-width:720px;";
      const scale = Math.min(4.2, 220 / state.design.widthMm);
      labels.slice(0, 6).forEach((row) => {
        const card = document.createElement("div");
        card.className = "label-canvas";
        card.style.width = `${state.design.widthMm * scale}px`;
        card.style.height = `${state.design.heightMm * scale}px`;
        window.LF_EDITOR.renderLabelContent(card, state.design, row, { useMm: false, pxPerMm: scale, interactive: false });
        stack.appendChild(card);
      });
      container.appendChild(stack);
      return;
    }

    // A4 / US Letter Sheet Preview (First page)
    const s = state.sheet;
    const perPage = Math.max(1, s.cols * s.rows);
    const skip = Math.max(0, Math.min(perPage - 1, parseInt(s.skipSlots, 10) || 0));
    const { slotW, slotH } = window.LF_EDITOR.computeSheetSlotSize(s);
    const totalPages = Math.ceil((labels.length + skip) / perPage);

    const note = document.createElement("div");
    note.style.cssText = "text-align:center;font-size:12px;color:var(--text-muted);margin-bottom:10px;";
    note.textContent = `Sheet Preview (Page 1 of ${totalPages}) — ${s.cols}×${s.rows} grid (${slotW}×${slotH}mm/label) • ${labels.length} total labels`;
    container.appendChild(note);

    const stageEl = document.getElementById("canvas-stage");
    const availW = Math.max(180, (stageEl ? stageEl.clientWidth : 340) - 36);
    const scale = Math.min(1.85, availW / s.pageW);
    const page = document.createElement("div");
    page.className = "sheet-preview-page";
    page.style.width = `${s.pageW * scale}px`;
    page.style.height = `${s.pageH * scale}px`;

    for (let idx = 0; idx < perPage; idx++) {
      const r = Math.floor(idx / s.cols);
      const c = idx % s.cols;
      const left = s.marginLeft + c * (slotW + s.gapX);
      const top = s.marginTop + r * (slotH + s.gapY);

      const slot = document.createElement("div");
      slot.className = "sheet-preview-slot";
      slot.style.left = `${left * scale}px`;
      slot.style.top = `${top * scale}px`;
      slot.style.width = `${slotW * scale}px`;
      slot.style.height = `${slotH * scale}px`;

      if (idx < skip) {
        slot.classList.add("skipped");
      } else {
        const row = labels[idx - skip];
        if (row) {
          window.LF_EDITOR.renderLabelContent(slot, state.design, row, { useMm: false, pxPerMm: scale, interactive: false });
        }
      }
      page.appendChild(slot);
    }
    container.appendChild(page);
  }

  /* ---------- Render Right Inspector & Layers ---------- */
  function renderLayers() {
    const list = document.getElementById("layer-list");
    if (!list) return;
    list.innerHTML = "";

    state.design.elements.forEach((el) => {
      const item = document.createElement("div");
      item.className = `layer-item${el.id === state.selectedElementId ? " selected" : ""}${el.visible ? "" : " hidden-layer"}`;

      const typeBadgeMap = { barcode: "BAR", qrcode: "QR", text: "TXT", line: "LINE", box: "BOX", image: "IMG" };
      const eyeSvg = el.visible
        ? '<svg class="ico ico-sm" viewBox="0 0 24 24"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>'
        : '<svg class="ico ico-sm" viewBox="0 0 24 24"><path d="M9.9 4.2A10.9 10.9 0 0 1 12 4c6.5 0 10 8 10 8a18.5 18.5 0 0 1-2.2 3.2"/><path d="M6.6 6.6A18.3 18.3 0 0 0 2 12s3.5 8 10 8a10.4 10.4 0 0 0 5.4-1.6"/><line x1="2" y1="2" x2="22" y2="22"/></svg>';
      const delSvg = '<svg class="ico ico-sm" viewBox="0 0 24 24"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';

      item.innerHTML = `
        <span class="layer-name"><span class="layer-type-badge">${typeBadgeMap[el.type] || "EL"}</span><span>${escapeHtml(el.label || el.type)}</span></span>
        <span class="layer-actions">
          <button type="button" class="icon-mini-btn" data-act="toggle" title="${el.visible ? "Hide layer" : "Show layer"}">${eyeSvg}</button>
          <button type="button" class="icon-mini-btn" data-act="delete" title="Delete layer">${delSvg}</button>
        </span>
      `;

      item.addEventListener("click", (e) => {
        const actBtn = e.target.closest("[data-act]");
        if (actBtn) {
          e.stopPropagation();
          const act = actBtn.dataset.act;
          if (act === "toggle") {
            el.visible = !el.visible;
            pushHistory();
            renderAll();
          } else if (act === "delete") {
            state.design.elements = state.design.elements.filter((x) => x.id !== el.id);
            if (state.selectedElementId === el.id) {
              state.selectedElementId = state.design.elements[0]?.id || null;
            }
            pushHistory();
            renderAll();
          }
          return;
        }
        state.selectedElementId = el.id;
        renderAll();
      });

      list.appendChild(item);
    });
  }

  function buildFontSelectOptions(selectedFontId) {
    const groups = new Map();
    window.LF_PRESETS.FONT_CATALOG.forEach((f) => {
      if (!groups.has(f.category)) groups.set(f.category, []);
      groups.get(f.category).push(f);
    });
    const current = selectedFontId || "sans";
    let html = "";
    groups.forEach((fonts, cat) => {
      html += `<optgroup label="${escapeAttr(cat)}">`;
      fonts.forEach((f) => {
        html += `<option value="${f.id}" ${current === f.id ? "selected" : ""}>${escapeHtml(f.name)}</option>`;
      });
      html += `</optgroup>`;
    });
    return html;
  }

  function renderInspector() {
    const panel = document.getElementById("element-inspector");
    if (!panel) return;
    const el = state.design.elements.find((x) => x.id === state.selectedElementId);
    if (!el) {
      panel.innerHTML = `<p class="field-hint">Click any element on the label canvas or Layers list to edit its position, font, size, or colors.</p>`;
      return;
    }

    let specificHtml = "";

    if (el.type === "text") {
      specificHtml = `
        <div class="field-group">
          <label class="field-label">Text Content <span style="font-weight:400;opacity:.8">Supports {title}, {price}, {code}</span></label>
          <input type="text" class="input" id="insp-text" value="${escapeAttr(el.text || "")}">
        </div>
        <div class="field-group">
          <label class="field-label">Font Style (40 Popular Fonts)</label>
          <select class="select" id="insp-fontfamily">${buildFontSelectOptions(el.fontFamily || "sans")}</select>
        </div>
        <div class="grid-2 field-group">
          <div>
            <label class="field-label">Font Size (pt)</label>
            <input type="number" step="0.5" min="4" max="60" class="input" id="insp-fontsize" value="${el.fontSize || 8}">
          </div>
          <div>
            <label class="field-label">Weight</label>
            <select class="select" id="insp-weight">
              <option value="400" ${el.fontWeight === "400" ? "selected" : ""}>Regular</option>
              <option value="500" ${el.fontWeight === "500" ? "selected" : ""}>Medium</option>
              <option value="600" ${el.fontWeight === "600" ? "selected" : ""}>Semi-Bold</option>
              <option value="700" ${el.fontWeight === "700" ? "selected" : ""}>Bold</option>
              <option value="800" ${el.fontWeight === "800" ? "selected" : ""}>Extra Bold</option>
            </select>
          </div>
        </div>
        <div class="grid-2 field-group">
          <div>
            <label class="field-label">Align</label>
            <select class="select" id="insp-align">
              <option value="left" ${el.align === "left" ? "selected" : ""}>Left</option>
              <option value="center" ${el.align === "center" ? "selected" : ""}>Center</option>
              <option value="right" ${el.align === "right" ? "selected" : ""}>Right</option>
            </select>
          </div>
          <div style="display:flex;align-items:flex-end;gap:0.75rem;padding-bottom:6px;">
            <label class="checkbox-row">
              <input type="checkbox" id="insp-italic" ${el.italic ? "checked" : ""}>
              <span>Italic</span>
            </label>
            <label class="checkbox-row">
              <input type="checkbox" id="insp-upper" ${el.uppercase ? "checked" : ""}>
              <span>CAPS</span>
            </label>
          </div>
        </div>
        <div class="grid-2 field-group">
          <div>
            <label class="field-label">Text Color</label>
            <div class="color-input-wrap">
              <input type="color" id="insp-color" value="${toHex(el.color, "#000000")}">
              <span style="font-size:11px;font-family:var(--font-mono)">${toHex(el.color, "#000000")}</span>
            </div>
          </div>
          <div>
            <label class="field-label">Badge Fill</label>
            <div class="color-input-wrap">
              <input type="color" id="insp-bg" value="${toHex(el.bgColor, "#ffffff")}">
              <button type="button" class="btn btn-xs" id="insp-bg-clear" title="Transparent">None</button>
            </div>
          </div>
        </div>
      `;
    } else if (el.type === "barcode") {
      const fmtOptions = window.LF_PRESETS.BARCODE_FORMATS.map(
        (f) => `<option value="${f.id}" ${(el.format || state.design.data.barcodeFormat) === f.id ? "selected" : ""}>${f.id}</option>`
      ).join("");
      specificHtml = `
        <div class="field-group">
          <label class="field-label">Barcode Value <span style="font-weight:400;opacity:.8">Default {code}</span></label>
          <input type="text" class="input" id="insp-bc-val" value="${escapeAttr(el.value || "{code}")}">
        </div>
        <div class="field-group">
          <label class="field-label">Barcode Format</label>
          <select class="select" id="insp-bc-format">${fmtOptions}</select>
        </div>
        <div class="field-group">
          <label class="field-label">Barcode Number Font</label>
          <select class="select" id="insp-bc-font">${buildFontSelectOptions(el.textFont || "mono")}</select>
        </div>
        <div class="grid-2 field-group">
          <div>
            <label class="field-label">Bar Scale</label>
            <input type="number" step="0.1" min="1" max="4" class="input" id="insp-bc-width" value="${el.barWidth || 1.6}">
          </div>
          <div>
            <label class="field-label">Text Size</label>
            <input type="number" step="1" min="7" max="24" class="input" id="insp-bc-fontsize" value="${el.fontSize || 11}">
          </div>
        </div>
        <div class="grid-2 field-group">
          <div>
            <label class="field-label">Quiet Margin</label>
            <input type="number" step="1" min="0" max="15" class="input" id="insp-bc-margin" value="${el.margin ?? 2}">
          </div>
          <div style="display:flex;align-items:flex-end;padding-bottom:6px;">
            <label class="checkbox-row">
              <input type="checkbox" id="insp-bc-showtext" ${el.displayValue !== false ? "checked" : ""}>
              <span>Show Text</span>
            </label>
          </div>
        </div>
        <div class="grid-2 field-group">
          <div>
            <label class="field-label">Bar Color</label>
            <input type="color" id="insp-fg" value="${toHex(el.fgColor, "#000000")}">
          </div>
          <div>
            <label class="field-label">Background</label>
            <input type="color" id="insp-bg" value="${toHex(el.bgColor, "#ffffff")}">
          </div>
        </div>
      `;
    } else if (el.type === "qrcode") {
      specificHtml = `
        <div class="field-group">
          <label class="field-label">QR Data Value</label>
          <input type="text" class="input" id="insp-qr-val" value="${escapeAttr(el.value || "{code}")}">
        </div>
        <div class="grid-2 field-group">
          <div>
            <label class="field-label">QR Color</label>
            <input type="color" id="insp-fg" value="${toHex(el.fgColor, "#000000")}">
          </div>
          <div>
            <label class="field-label">Background</label>
            <input type="color" id="insp-bg" value="${toHex(el.bgColor, "#ffffff")}">
          </div>
        </div>
      `;
    } else if (el.type === "line" || el.type === "box") {
      specificHtml = `
        <div class="grid-2 field-group">
          <div>
            <label class="field-label">Stroke / Color</label>
            <input type="color" id="insp-color" value="${toHex(el.color, "#000000")}">
          </div>
          ${el.type === "box" ? `
          <div>
            <label class="field-label">Border (mm)</label>
            <input type="number" step="0.1" min="0.1" max="3" class="input" id="insp-bw" value="${el.borderWidth || 0.35}">
          </div>` : ""}
        </div>
      `;
    } else if (el.type === "image") {
      specificHtml = `
        <div class="field-group">
          <label class="field-label">Replace Logo / Image</label>
          <input type="file" accept="image/*" class="input" id="insp-img-file">
        </div>
      `;
    }

    panel.innerHTML = `
      <div class="align-bar" title="Align Element to Label">
        <button type="button" data-align="left" title="Align Left"><svg class="ico ico-sm" viewBox="0 0 24 24"><line x1="4" y1="4" x2="4" y2="20"/><rect x="8" y="6" width="12" height="5" rx="1"/><rect x="8" y="13" width="8" height="5" rx="1"/></svg></button>
        <button type="button" data-align="center-h" title="Center Horizontally"><svg class="ico ico-sm" viewBox="0 0 24 24"><line x1="12" y1="3" x2="12" y2="21"/><rect x="6" y="6" width="12" height="5" rx="1"/><rect x="8" y="13" width="8" height="5" rx="1"/></svg></button>
        <button type="button" data-align="right" title="Align Right"><svg class="ico ico-sm" viewBox="0 0 24 24"><line x1="20" y1="4" x2="20" y2="20"/><rect x="4" y="6" width="12" height="5" rx="1"/><rect x="8" y="13" width="8" height="5" rx="1"/></svg></button>
        <button type="button" data-align="top" title="Align Top"><svg class="ico ico-sm" viewBox="0 0 24 24"><line x1="4" y1="4" x2="20" y2="4"/><rect x="6" y="8" width="5" height="12" rx="1"/><rect x="13" y="8" width="5" height="8" rx="1"/></svg></button>
        <button type="button" data-align="center-v" title="Center Vertically"><svg class="ico ico-sm" viewBox="0 0 24 24"><line x1="3" y1="12" x2="21" y2="12"/><rect x="6" y="6" width="5" height="12" rx="1"/><rect x="13" y="8" width="5" height="8" rx="1"/></svg></button>
        <button type="button" data-align="bottom" title="Align Bottom"><svg class="ico ico-sm" viewBox="0 0 24 24"><line x1="4" y1="20" x2="20" y2="20"/><rect x="6" y="4" width="5" height="12" rx="1"/><rect x="13" y="8" width="5" height="8" rx="1"/></svg></button>
      </div>
      <div class="grid-2 field-group">
        <div>
          <label class="field-label">X (${state.unit})</label>
          <input type="number" step="0.2" class="input" id="insp-x" value="${fromMm(el.x)}">
        </div>
        <div>
          <label class="field-label">Y (${state.unit})</label>
          <input type="number" step="0.2" class="input" id="insp-y" value="${fromMm(el.y)}">
        </div>
      </div>
      <div class="grid-2 field-group">
        <div>
          <label class="field-label">Width (${state.unit})</label>
          <input type="number" step="0.2" min="0.5" class="input" id="insp-w" value="${fromMm(el.w)}">
        </div>
        <div>
          <label class="field-label">Height (${state.unit})</label>
          <input type="number" step="0.2" min="0.3" class="input" id="insp-h" value="${fromMm(el.h)}">
        </div>
      </div>
      <div class="field-group">
        <label class="field-label">Rotation</label>
        <select class="select" id="insp-rot">
          <option value="0" ${(el.rotation || 0) === 0 ? "selected" : ""}>0° (Normal)</option>
          <option value="90" ${el.rotation === 90 ? "selected" : ""}>90° Clockwise</option>
          <option value="180" ${el.rotation === 180 ? "selected" : ""}>180° Flipped</option>
          <option value="270" ${el.rotation === 270 ? "selected" : ""}>270° Counter-CW</option>
        </select>
      </div>
      <hr class="divider">
      ${specificHtml}
    `;

    // Bind Alignment Buttons
    panel.querySelectorAll("[data-align]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const a = btn.dataset.align;
        if (a === "left") el.x = 1.5;
        if (a === "center-h") el.x = window.LF_EDITOR.roundMm((state.design.widthMm - el.w) / 2);
        if (a === "right") el.x = window.LF_EDITOR.roundMm(state.design.widthMm - el.w - 1.5);
        if (a === "top") el.y = 1.5;
        if (a === "center-v") el.y = window.LF_EDITOR.roundMm((state.design.heightMm - el.h) / 2);
        if (a === "bottom") el.y = window.LF_EDITOR.roundMm(state.design.heightMm - el.h - 1.5);
        pushHistory();
        renderAll();
      });
    });

    // Bind Geometry Inputs
    bindVal("insp-x", (v) => { el.x = Math.max(0, toMm(v)); });
    bindVal("insp-y", (v) => { el.y = Math.max(0, toMm(v)); });
    bindVal("insp-w", (v) => { el.w = Math.max(1, toMm(v)); });
    bindVal("insp-h", (v) => { el.h = Math.max(0.3, toMm(v)); });
    bindVal("insp-rot", (v) => { el.rotation = parseInt(v, 10) || 0; }, true);

    // Type-specific bindings
    bindVal("insp-text", (v) => { el.text = v; });
    bindVal("insp-fontsize", (v) => { el.fontSize = parseFloat(v) || 8; });
    bindVal("insp-fontfamily", (v) => {
      el.fontFamily = v;
      window.LF_PRESETS.ensureFontLoaded(v, () => renderCanvas());
    }, true);
    bindVal("insp-weight", (v) => { el.fontWeight = v; }, true);
    bindVal("insp-align", (v) => { el.align = v; }, true);
    bindVal("insp-color", (v) => { el.color = v; });
    bindVal("insp-fg", (v) => { el.fgColor = v; });
    bindVal("insp-bg", (v) => { el.bgColor = v; });
    bindVal("insp-bw", (v) => { el.borderWidth = parseFloat(v) || 0.35; });
    bindVal("insp-qr-val", (v) => { el.value = v; });
    bindVal("insp-bc-val", (v) => { el.value = v; });
    bindVal("insp-bc-font", (v) => {
      el.textFont = v;
      window.LF_PRESETS.ensureFontLoaded(v, () => renderCanvas());
    }, true);

    const italicChk = document.getElementById("insp-italic");
    if (italicChk) {
      italicChk.addEventListener("change", () => {
        el.italic = italicChk.checked;
        pushHistory();
        renderCanvas();
      });
    }
    const upperChk = document.getElementById("insp-upper");
    if (upperChk) {
      upperChk.addEventListener("change", () => {
        el.uppercase = upperChk.checked;
        pushHistory();
        renderCanvas();
      });
    }

    const bgClear = document.getElementById("insp-bg-clear");
    if (bgClear) {
      bgClear.addEventListener("click", () => {
        el.bgColor = "transparent";
        pushHistory();
        renderAll();
      });
    }

    bindVal("insp-bc-format", (v) => {
      el.format = v;
      state.design.data.barcodeFormat = v;
      const mainSel = document.getElementById("input-barcode-format");
      if (mainSel) mainSel.value = v;
    }, true);
    bindVal("insp-bc-width", (v) => { el.barWidth = parseFloat(v) || 1.6; });
    bindVal("insp-bc-fontsize", (v) => { el.fontSize = parseInt(v, 10) || 11; });
    bindVal("insp-bc-margin", (v) => { el.margin = parseInt(v, 10) || 0; });

    const showTxt = document.getElementById("insp-bc-showtext");
    if (showTxt) {
      showTxt.addEventListener("change", () => {
        el.displayValue = showTxt.checked;
        pushHistory();
        renderCanvas();
      });
    }

    const imgFile = document.getElementById("insp-img-file");
    if (imgFile) {
      imgFile.addEventListener("change", (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        readImageAsDataURL(file, (url) => {
          el.src = url;
          pushHistory();
          renderCanvas();
        });
      });
    }
  }

  function bindVal(id, setter, commitImmediate = false) {
    const node = document.getElementById(id);
    if (!node) return;
    const evt = node.tagName === "SELECT" ? "change" : "input";
    node.addEventListener(evt, () => {
      setter(node.value);
      renderCanvas();
      if (commitImmediate) pushHistory();
    });
    if (!commitImmediate) {
      node.addEventListener("change", () => pushHistory());
    }
  }

  /* ---------- Batch Preview Rendering ---------- */
  function renderBatchPreview() {
    const box = document.getElementById("batch-preview-box");
    if (!box) return;

    if (state.batch.mode === "single") {
      box.innerHTML = "";
      return;
    }

    const items =
      state.batch.mode === "sequence"
        ? window.LF_BATCH.generateSequence(state.batch.sequence, state.design.data)
        : window.LF_BATCH.parseCSV(state.batch.csvText, state.design.data);

    const totalLabels = items.reduce((acc, it) => acc + (it.copies || 1), 0);
    const previewHtml = items
      .slice(0, 25)
      .map(
        (it, idx) => `
      <div class="batch-preview-row${idx === state.batch.previewIndex ? " active" : ""}" data-batch-idx="${idx}">
        <span><strong>${escapeHtml(it.code)}</strong> — ${escapeHtml(it.title || "")}</span>
        <span>×${it.copies || 1}</span>
      </div>`
      )
      .join("");

    box.innerHTML = `
      <div class="batch-summary-box">
        <strong>${items.length} unique items</strong> • <strong>${totalLabels} total labels</strong> ready to print. Click a row to preview on canvas:
      </div>
      <div class="batch-preview-list">${previewHtml || '<div style="padding:8px;color:var(--text-light)">No rows parsed yet.</div>'}</div>
    `;

    box.querySelectorAll("[data-batch-idx]").forEach((row) => {
      row.addEventListener("click", () => {
        state.batch.previewIndex = parseInt(row.dataset.batchIdx, 10) || 0;
        renderBatchPreview();
        renderCanvas();
      });
    });
  }

  /* ---------- Templates & Saved Designs ---------- */
  let activeTemplateCategory = "All";

  function renderTemplatesAndSaved() {
    const filterBar = document.getElementById("template-filter-bar");
    const tplWrap = document.getElementById("starter-templates-list");

    const categories = ["All", ...new Set(templates.map((t) => t.category || "Retail"))];
    if (filterBar) {
      filterBar.innerHTML = categories
        .map(
          (cat) =>
            `<button type="button" class="filter-pill${activeTemplateCategory === cat ? " active" : ""}" data-tpl-cat="${escapeAttr(cat)}">${escapeHtml(cat)}</button>`
        )
        .join("");
      filterBar.querySelectorAll("[data-tpl-cat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeTemplateCategory = btn.dataset.tplCat;
          renderTemplatesAndSaved();
        });
      });
    }

    if (tplWrap) {
      const visibleTpls =
        activeTemplateCategory === "All"
          ? templates
          : templates.filter((t) => (t.category || "Retail") === activeTemplateCategory);

      tplWrap.innerHTML = visibleTpls
        .map(
          (t) => `
        <button type="button" class="template-card" style="--tpl-accent:${escapeAttr(t.accent || "#2563eb")}" data-tpl-id="${t.id}">
          <div>
            <h4>${escapeHtml(t.name)}</h4>
            <p>${escapeHtml(t.desc)}</p>
          </div>
          <span class="template-tag">${escapeHtml(t.tag)}</span>
        </button>`
        )
        .join("");

      tplWrap.querySelectorAll("[data-tpl-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const found = templates.find((t) => t.id === btn.dataset.tplId);
          if (!found) return;
          state.design = deepClone(found);
          if (found.sheetPresetId) {
            const sp = window.LF_PRESETS.SHEET_PRESETS.find((x) => x.id === found.sheetPresetId);
            if (sp) Object.assign(state.sheet, { ...sp, presetId: sp.id });
          }
          state.selectedElementId = state.design.elements.find((e) => e.type === "barcode")?.id || state.design.elements[0]?.id || null;
          window.LF_PRESETS.ensureDesignFontsLoaded(state.design, () => renderCanvas());
          pushHistory();
          syncAllInputsFromState();
          renderAll();
          showToast(`Loaded "${found.name}"`);
        });
      });
    }

    renderSavedDesigns();
  }

  function getSavedDesigns() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_SAVED_KEY) || "[]");
    } catch (_) {
      return [];
    }
  }

  function renderSavedDesigns() {
    const wrap = document.getElementById("saved-designs-list");
    if (!wrap) return;
    const saved = getSavedDesigns();
    if (saved.length === 0) {
      wrap.innerHTML = `<p class="field-hint">No saved designs yet. Click "Save Current Design" above to store your shop's custom label in this browser.</p>`;
      return;
    }

    wrap.innerHTML = saved
      .map(
        (s, idx) => `
      <div class="saved-item">
        <div class="saved-item-info">
          <strong>${escapeHtml(s.name)}</strong>
          <span>${s.design.widthMm}×${s.design.heightMm}mm • ${s.design.printMode === "thermal" ? "Thermal" : "Sheet"}</span>
        </div>
        <div style="display:flex;gap:4px;">
          <button type="button" class="btn btn-xs btn-primary" data-load-saved="${idx}">Load</button>
          <button type="button" class="btn btn-xs btn-danger" data-del-saved="${idx}">✕</button>
        </div>
      </div>`
      )
      .join("");

    wrap.querySelectorAll("[data-load-saved]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const list = getSavedDesigns();
        const item = list[parseInt(btn.dataset.loadSaved, 10)];
        if (!item) return;
        state.design = deepClone(item.design);
        if (item.sheet) state.sheet = deepClone(item.sheet);
        state.selectedElementId = state.design.elements[0]?.id || null;
        window.LF_PRESETS.ensureDesignFontsLoaded(state.design, () => renderCanvas());
        pushHistory();
        syncAllInputsFromState();
        renderAll();
        showToast(`Loaded "${item.name}"`);
      });
    });

    wrap.querySelectorAll("[data-del-saved]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const list = getSavedDesigns();
        list.splice(parseInt(btn.dataset.delSaved, 10), 1);
        localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(list));
        renderSavedDesigns();
        showToast("Deleted saved design");
      });
    });
  }

  /* ---------- Size Preset Grids ---------- */
  function renderSizePresets() {
    const tGrid = document.getElementById("thermal-preset-grid");
    if (tGrid) {
      tGrid.innerHTML = window.LF_PRESETS.THERMAL_PRESETS.map(
        (p) => `
        <button type="button" class="preset-card${state.design.widthMm === p.w && state.design.heightMm === p.h ? " active" : ""}" data-tpreset="${p.id}">
          <strong>${p.name}</strong>
          <span>${p.tag}</span>
        </button>`
      ).join("");

      tGrid.querySelectorAll("[data-tpreset]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const p = window.LF_PRESETS.THERMAL_PRESETS.find((x) => x.id === btn.dataset.tpreset);
          if (!p) return;
          window.LF_EDITOR.scaleElementsToNewSize(state.design, p.w, p.h);
          pushHistory();
          syncAllInputsFromState();
          renderAll();
          showToast(`Label resized to ${p.name}`);
        });
      });
    }

    const sGrid = document.getElementById("sheet-preset-grid");
    if (sGrid) {
      sGrid.innerHTML = window.LF_PRESETS.SHEET_PRESETS.map(
        (p) => `
        <button type="button" class="preset-card${state.sheet.presetId === p.id ? " active" : ""}" data-spreset="${p.id}">
          <strong>${p.name}</strong>
          <span>${p.tag}</span>
        </button>`
      ).join("");

      sGrid.querySelectorAll("[data-spreset]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const p = window.LF_PRESETS.SHEET_PRESETS.find((x) => x.id === btn.dataset.spreset);
          if (!p) return;
          Object.assign(state.sheet, { ...p, presetId: p.id });
          const { slotW, slotH } = window.LF_EDITOR.computeSheetSlotSize(state.sheet);
          window.LF_EDITOR.scaleElementsToNewSize(state.design, slotW, slotH);
          pushHistory();
          syncAllInputsFromState();
          renderAll();
          showToast(`Sheet set to ${p.name} (${slotW}×${slotH}mm)`);
        });
      });
    }
  }

  /* ---------- Sync Form Inputs from Current State ---------- */
  function syncAllInputsFromState() {
    setVal("input-code", state.design.data.code);
    setVal("input-barcode-format", state.design.data.barcodeFormat);
    setVal("input-title", state.design.data.title);
    setVal("input-subtitle", state.design.data.subtitle);
    setVal("input-price", state.design.data.price);
    setVal("input-currency", state.design.data.currency);
    setVal("input-brand", state.design.data.brand);

    setVal("input-label-w", fromMm(state.design.widthMm));
    setVal("input-label-h", fromMm(state.design.heightMm));
    document.querySelectorAll(".unit-label").forEach((n) => (n.textContent = state.unit));

    setVal("input-label-bg", toHex(state.design.bgColor, "#ffffff"));
    setVal("input-label-radius", state.design.borderRadiusMm || 0);
    const borderChk = document.getElementById("input-label-border");
    if (borderChk) borderChk.checked = !!state.design.borderEnabled;

    // Sheet inputs
    setVal("sheet-page-w", state.sheet.pageW);
    setVal("sheet-page-h", state.sheet.pageH);
    setVal("sheet-cols", state.sheet.cols);
    setVal("sheet-rows", state.sheet.rows);
    setVal("sheet-mt", state.sheet.marginTop);
    setVal("sheet-ml", state.sheet.marginLeft);
    setVal("sheet-gx", state.sheet.gapX);
    setVal("sheet-gy", state.sheet.gapY);
    setVal("sheet-skip", state.sheet.skipSlots);
    const cg = document.getElementById("sheet-cut-guides");
    if (cg) cg.checked = !!state.sheet.cutGuides;

    // Toggle thermal vs sheet sections
    document.querySelectorAll("[data-print-mode]").forEach((b) => {
      b.classList.toggle("active", b.dataset.printMode === state.design.printMode);
    });
    const tSec = document.getElementById("thermal-size-section");
    const sSec = document.getElementById("sheet-size-section");
    if (tSec) tSec.style.display = state.design.printMode === "thermal" ? "block" : "none";
    if (sSec) sSec.style.display = state.design.printMode === "sheet" ? "block" : "none";

    // Unit toggle buttons
    document.querySelectorAll("[data-unit]").forEach((b) => {
      b.classList.toggle("active", b.dataset.unit === state.unit);
    });

    // Batch mode toggles
    document.querySelectorAll("[data-batch-mode]").forEach((b) => {
      b.classList.toggle("active", b.dataset.batchMode === state.batch.mode);
    });
    const mSingle = document.getElementById("mode-single-pane");
    const mSeq = document.getElementById("mode-sequence-pane");
    const mCsv = document.getElementById("mode-csv-pane");
    if (mSingle) mSingle.style.display = state.batch.mode === "single" ? "block" : "none";
    if (mSeq) mSeq.style.display = state.batch.mode === "sequence" ? "block" : "none";
    if (mCsv) mCsv.style.display = state.batch.mode === "csv" ? "block" : "none";

    setVal("input-single-copies", state.batch.singleCopies);
    setVal("seq-prefix", state.batch.sequence.prefix);
    setVal("seq-start", state.batch.sequence.start);
    setVal("seq-count", state.batch.sequence.count);
    setVal("seq-step", state.batch.sequence.step);
    setVal("seq-pad", state.batch.sequence.pad);
    setVal("seq-suffix", state.batch.sequence.suffix);
    setVal("seq-copies", state.batch.sequence.copies);
    setVal("csv-textarea", state.batch.csvText);

    renderSizePresets();
  }

  function renderAll() {
    renderCanvas();
    renderLayers();
    renderInspector();
    renderBatchPreview();
  }

  /* ---------- Event Wiring ---------- */
  function initEventListeners() {
    // Left panel tabs
    document.querySelectorAll(".tab-btn[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.tab;
        document.querySelectorAll(".tab-btn[data-tab]").forEach((b) => b.classList.toggle("active", b === btn));
        document.querySelectorAll(".tab-pane").forEach((p) => p.classList.toggle("active", p.id === `tab-${target}`));
      });
    });

    // Populate barcode format dropdown
    const fmtSelect = document.getElementById("input-barcode-format");
    if (fmtSelect) {
      fmtSelect.innerHTML = window.LF_PRESETS.BARCODE_FORMATS.map(
        (f) => `<option value="${f.id}">${f.name}</option>`
      ).join("");
      fmtSelect.addEventListener("change", () => {
        const newFmt = fmtSelect.value;
        state.design.data.barcodeFormat = newFmt;
        state.design.elements.forEach((el) => {
          if (el.type === "barcode") el.format = newFmt;
        });
        // Check if current code is valid for new format; if not, offer sample automatically
        const check = window.LF_BARCODE.normalizeBarcodeValue(state.design.data.code, newFmt);
        if (!check.valid) {
          const spec = window.LF_PRESETS.BARCODE_FORMATS.find((f) => f.id === newFmt);
          if (spec) {
            state.design.data.code = spec.sample;
            setVal("input-code", spec.sample);
            showToast(`Loaded valid ${newFmt} sample code`);
          }
        }
        pushHistory();
        renderAll();
      });
    }

    // Content fields live binding
    [
      ["input-code", "code"],
      ["input-title", "title"],
      ["input-subtitle", "subtitle"],
      ["input-price", "price"],
      ["input-currency", "currency"],
      ["input-brand", "brand"]
    ].forEach(([id, key]) => {
      const node = document.getElementById(id);
      if (!node) return;
      node.addEventListener("input", () => {
        state.design.data[key] = node.value;
        renderCanvas();
        if (state.batch.mode !== "single") renderBatchPreview();
      });
      node.addEventListener("change", () => pushHistory());
    });

    // Random Barcode Generator Helper
    const btnRandom = document.getElementById("btn-random-code");
    if (btnRandom) {
      btnRandom.addEventListener("click", () => {
        const fmt = state.design.data.barcodeFormat;
        let val = "";
        if (fmt === "EAN13") {
          const base12 = "890" + String(Math.floor(100000000 + Math.random() * 899999999));
          val = window.LF_BARCODE.normalizeBarcodeValue(base12, "EAN13").value;
        } else if (fmt === "EAN8") {
          const base7 = String(Math.floor(1000000 + Math.random() * 8999999));
          val = window.LF_BARCODE.normalizeBarcodeValue(base7, "EAN8").value;
        } else if (fmt === "UPC") {
          const base11 = "0" + String(Math.floor(1000000000 + Math.random() * 8999999999));
          val = window.LF_BARCODE.normalizeBarcodeValue(base11, "UPC").value;
        } else if (fmt === "ITF14") {
          const base13 = "100" + String(Math.floor(1000000000 + Math.random() * 8999999999));
          val = window.LF_BARCODE.normalizeBarcodeValue(base13, "ITF14").value;
        } else if (fmt === "pharmacode") {
          val = String(Math.floor(1000 + Math.random() * 90000));
        } else if (fmt === "MSI") {
          val = String(Math.floor(10000000 + Math.random() * 89999999));
        } else if (fmt === "codabar") {
          val = "A" + String(Math.floor(100000 + Math.random() * 899999)) + "B";
        } else {
          val = "SKU-" + String(Math.floor(100000 + Math.random() * 899999));
        }
        state.design.data.code = val;
        setVal("input-code", val);
        pushHistory();
        renderCanvas();
      });
    }

    // Batch Mode Switcher
    document.querySelectorAll("[data-batch-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.batch.mode = btn.dataset.batchMode;
        state.batch.previewIndex = 0;
        syncAllInputsFromState();
        renderAll();
      });
    });

    // Single Copies
    onEl("input-single-copies", "input", (e) => {
      state.batch.singleCopies = Math.max(1, parseInt(e.target.value, 10) || 1);
      renderCanvas();
    });

    // Sequence Inputs
    [
      ["seq-prefix", "prefix", false],
      ["seq-start", "start", true],
      ["seq-count", "count", true],
      ["seq-step", "step", true],
      ["seq-pad", "pad", true],
      ["seq-suffix", "suffix", false],
      ["seq-copies", "copies", true]
    ].forEach(([id, key, isNum]) => {
      onEl(id, "input", (e) => {
        state.batch.sequence[key] = isNum ? parseInt(e.target.value, 10) || 0 : e.target.value;
        state.batch.previewIndex = 0;
        renderBatchPreview();
        renderCanvas();
      });
    });

    // CSV Paste & Upload
    onEl("csv-textarea", "input", (e) => {
      state.batch.csvText = e.target.value;
      state.batch.previewIndex = 0;
      renderBatchPreview();
      renderCanvas();
    });

    onEl("csv-file-input", "change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        state.batch.csvText = String(reader.result || "");
        setVal("csv-textarea", state.batch.csvText);
        state.batch.previewIndex = 0;
        renderBatchPreview();
        renderCanvas();
        showToast(`Imported ${file.name}`);
      };
      reader.readAsText(file);
    });

    onEl("btn-download-sample-csv", "click", () => {
      const blob = new Blob([window.LF_BATCH.getSampleCSV()], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "quickbarcode-sample-batch.csv";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });

    // Print Mode Switcher (Thermal vs Sheet)
    document.querySelectorAll("[data-print-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.printMode;
        if (state.design.printMode === mode) return;
        state.design.printMode = mode;
        if (mode === "sheet") {
          const { slotW, slotH } = window.LF_EDITOR.computeSheetSlotSize(state.sheet);
          window.LF_EDITOR.scaleElementsToNewSize(state.design, slotW, slotH);
        }
        pushHistory();
        syncAllInputsFromState();
        renderAll();
      });
    });

    // Unit Switcher (mm / cm / in)
    document.querySelectorAll("[data-unit]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.unit = btn.dataset.unit;
        syncAllInputsFromState();
        renderAll();
      });
    });

    // Custom Label Width & Height
    onEl("btn-apply-custom-size", "click", () => {
      const wMm = Math.max(15, Math.min(300, toMm(document.getElementById("input-label-w").value)));
      const hMm = Math.max(10, Math.min(300, toMm(document.getElementById("input-label-h").value)));
      window.LF_EDITOR.scaleElementsToNewSize(state.design, wMm, hMm);
      pushHistory();
      syncAllInputsFromState();
      renderAll();
      showToast(`Resized label to ${fromMm(wMm)}×${fromMm(hMm)} ${state.unit}`);
    });

    // Label Appearance (BG, Border, Radius)
    onEl("input-label-bg", "input", (e) => {
      state.design.bgColor = e.target.value;
      renderCanvas();
    });
    onEl("input-label-bg", "change", () => pushHistory());
    onEl("input-label-border", "change", (e) => {
      state.design.borderEnabled = e.target.checked;
      pushHistory();
      renderCanvas();
    });
    onEl("input-label-radius", "input", (e) => {
      state.design.borderRadiusMm = parseFloat(e.target.value) || 0;
      renderCanvas();
    });
    onEl("input-label-radius", "change", () => pushHistory());

    // Sheet Grid Custom Controls
    [
      ["sheet-page-w", "pageW"],
      ["sheet-page-h", "pageH"],
      ["sheet-cols", "cols"],
      ["sheet-rows", "rows"],
      ["sheet-mt", "marginTop"],
      ["sheet-ml", "marginLeft"],
      ["sheet-gx", "gapX"],
      ["sheet-gy", "gapY"],
      ["sheet-skip", "skipSlots"]
    ].forEach(([id, key]) => {
      onEl(id, "change", (e) => {
        const v = parseFloat(e.target.value);
        if (!isNaN(v)) {
          state.sheet[key] = key === "cols" || key === "rows" ? Math.max(1, Math.round(v)) : Math.max(0, v);
          state.sheet.presetId = "custom";
          if (key === "marginTop") state.sheet.marginBottom = state.sheet.marginTop;
          if (key === "marginLeft") state.sheet.marginRight = state.sheet.marginLeft;
          const { slotW, slotH } = window.LF_EDITOR.computeSheetSlotSize(state.sheet);
          if (state.design.printMode === "sheet" && key !== "skipSlots") {
            window.LF_EDITOR.scaleElementsToNewSize(state.design, slotW, slotH);
          }
          pushHistory();
          syncAllInputsFromState();
          renderAll();
        }
      });
    });

    onEl("sheet-cut-guides", "change", (e) => {
      state.sheet.cutGuides = e.target.checked;
      renderCanvas();
    });

    // Canvas Toolbar Controls
    onEl("btn-undo", "click", undo);
    onEl("btn-redo", "click", redo);
    onEl("btn-zoom-in", "click", () => {
      state.zoom = Math.min(2.2, Number((state.zoom + 0.15).toFixed(2)));
      renderCanvas();
    });
    onEl("btn-zoom-out", "click", () => {
      state.zoom = Math.max(0.5, Number((state.zoom - 0.15).toFixed(2)));
      renderCanvas();
    });
    onEl("btn-zoom-fit", "click", () => {
      state.zoom = 1;
      renderCanvas();
    });
    onEl("btn-toggle-grid", "click", (e) => {
      state.showGrid = !state.showGrid;
      e.currentTarget.classList.toggle("btn-active-toggle", state.showGrid);
      renderCanvas();
    });
    onEl("btn-toggle-safe", "click", (e) => {
      state.showSafeZone = !state.showSafeZone;
      e.currentTarget.classList.toggle("btn-active-toggle", state.showSafeZone);
      renderCanvas();
    });
    onEl("btn-view-editor", "click", () => {
      state.viewMode = "editor";
      document.getElementById("btn-view-editor")?.classList.add("active");
      document.getElementById("btn-view-sheet")?.classList.remove("active");
      renderCanvas();
    });
    onEl("btn-view-sheet", "click", () => {
      state.viewMode = "sheet-preview";
      document.getElementById("btn-view-sheet")?.classList.add("active");
      document.getElementById("btn-view-editor")?.classList.remove("active");
      renderCanvas();
    });

    // Add New Elements
    onEl("btn-add-text", "click", () => addElement("text"));
    onEl("btn-add-barcode", "click", () => addElement("barcode"));
    onEl("btn-add-qr", "click", () => addElement("qrcode"));
    onEl("btn-add-line", "click", () => addElement("line"));
    onEl("btn-add-box", "click", () => addElement("box"));
    onEl("input-add-logo", "change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      readImageAsDataURL(file, (url) => {
        addElement("image", url);
        e.target.value = "";
      });
    });

    // Save / Export / Import JSON Design
    onEl("btn-save-design", "click", () => {
      const nameInput = document.getElementById("input-save-name");
      const name = (nameInput?.value || "").trim() || `${state.design.data.brand || "My Label"} (${state.design.widthMm}×${state.design.heightMm}mm)`;
      const list = getSavedDesigns();
      list.unshift({
        name,
        savedAt: new Date().toISOString(),
        design: deepClone(state.design),
        sheet: deepClone(state.sheet)
      });
      localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(list.slice(0, 30)));
      if (nameInput) nameInput.value = "";
      renderSavedDesigns();
      showToast(`Saved "${name}"`);
    });

    onEl("btn-export-json", "click", () => {
      const payload = JSON.stringify({ version: 1, design: state.design, sheet: state.sheet }, null, 2);
      const blob = new Blob([payload], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "quickbarcode-design.json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast("Exported design JSON");
    });

    onEl("input-import-json", "change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (!parsed.design || !Array.isArray(parsed.design.elements)) throw new Error("Invalid file");
          state.design = parsed.design;
          if (parsed.sheet) state.sheet = parsed.sheet;
          state.selectedElementId = state.design.elements[0]?.id || null;
          window.LF_PRESETS.ensureDesignFontsLoaded(state.design, () => renderCanvas());
          pushHistory();
          syncAllInputsFromState();
          renderAll();
          showToast("Imported design successfully");
        } catch (_) {
          showToast("Invalid QuickBarcode JSON file");
        }
        e.target.value = "";
      };
      reader.readAsText(file);
    });

    // Primary Print & Export Actions
    const doPrint = () => {
      const list = window.LF_BATCH.expandLabels(state.design, state.batch);
      if (window.QB_TRACKER) {
        window.QB_TRACKER.track("print", `${state.design.printMode}:${list.length}pcs:${state.design.widthMm}x${state.design.heightMm}mm`);
      }
      window.LF_EXPORT.printLabels(state.design, state.sheet, list);
    };
    onEl("btn-print-main", "click", doPrint);
    onEl("btn-print-header", "click", doPrint);

    const doPdf = async () => {
      const btn = document.getElementById("btn-export-pdf");
      const origText = btn ? btn.textContent : "";
      try {
        if (btn) {
          btn.disabled = true;
          btn.textContent = "Building PDF...";
        }
        const list = window.LF_BATCH.expandLabels(state.design, state.batch);
        await window.LF_EXPORT.downloadPDF(state.design, state.sheet, list);
        if (window.QB_TRACKER) {
          window.QB_TRACKER.track("pdf_export", `${state.design.printMode}:${list.length}pcs`);
        }
        showToast(`Downloaded PDF (${list.length} label${list.length > 1 ? "s" : ""})`);
      } catch (err) {
        showToast(err.message || "PDF export failed");
      } finally {
        if (btn) {
          btn.disabled = false;
          btn.textContent = origText;
        }
      }
    };
    onEl("btn-export-pdf", "click", doPdf);
    onEl("btn-pdf-header", "click", doPdf);

    onEl("btn-export-png", "click", async () => {
      await window.LF_EXPORT.downloadPNG(state.design, getActivePreviewRow(), 300);
      if (window.QB_TRACKER) window.QB_TRACKER.track("png_export", `${state.design.widthMm}x${state.design.heightMm}mm`);
      showToast("Downloaded 300 DPI PNG");
    });

    onEl("btn-export-svg", "click", () => {
      window.LF_EXPORT.downloadSVG(state.design, getActivePreviewRow());
      if (window.QB_TRACKER) window.QB_TRACKER.track("svg_export", `${state.design.widthMm}x${state.design.heightMm}mm`);
      showToast("Downloaded Vector SVG");
    });

    // Interactive Canvas Drag & Resize
    const canvasEl = document.getElementById("label-canvas");
    if (canvasEl) {
      window.LF_EDITOR.attachCanvasInteractions(canvasEl, () => state, {
        onSelect: (id) => {
          state.selectedElementId = id;
          renderLayers();
          renderInspector();
          canvasEl.querySelectorAll(".canvas-el").forEach((n) => {
            n.classList.toggle("selected", n.dataset.elId === id);
          });
        },
        onLiveUpdate: () => {
          renderCanvas();
          renderInspector();
        },
        onCommitHistory: () => {
          pushHistory();
        }
      });

      // Double-click any label element on canvas to open Design Inspector tab directly
      canvasEl.addEventListener("dblclick", (e) => {
        if (e.target.closest(".canvas-el")) {
          const designBtn = document.querySelector('.tab-btn[data-tab="design"]');
          if (designBtn) designBtn.click();
        }
      });
    }

    // Keyboard Shortcuts (Undo/Redo, Arrow Nudge, Delete)
    document.addEventListener("keydown", (e) => {
      const tag = document.activeElement?.tagName;
      const isEditingInput = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !isEditingInput) {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y" && !isEditingInput) {
        e.preventDefault();
        redo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "p") {
        e.preventDefault();
        doPrint();
        return;
      }

      if (isEditingInput || !state.selectedElementId) return;
      const el = state.design.elements.find((x) => x.id === state.selectedElementId);
      if (!el) return;

      const step = e.shiftKey ? 1 : 0.25;
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
        e.preventDefault();
        if (e.key === "ArrowLeft") el.x = window.LF_EDITOR.roundMm(Math.max(0, el.x - step));
        if (e.key === "ArrowRight") el.x = window.LF_EDITOR.roundMm(Math.min(state.design.widthMm - el.w, el.x + step));
        if (e.key === "ArrowUp") el.y = window.LF_EDITOR.roundMm(Math.max(0, el.y - step));
        if (e.key === "ArrowDown") el.y = window.LF_EDITOR.roundMm(Math.min(state.design.heightMm - el.h, el.y + step));
        renderAll();
        pushHistory();
      } else if (e.key === "Delete") {
        e.preventDefault();
        state.design.elements = state.design.elements.filter((x) => x.id !== el.id);
        state.selectedElementId = state.design.elements[0]?.id || null;
        pushHistory();
        renderAll();
      }
    });

    // Resize listener to keep canvas centered and crisp
    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => renderCanvas(), 120);
    });
  }

  function addElement(type, imageSrc) {
    const id = "el-" + Date.now().toString(36);
    const W = state.design.widthMm;
    const H = state.design.heightMm;
    let newEl;

    if (type === "text") {
      newEl = {
        id, type: "text", label: "Custom Text", text: "Custom Text",
        x: 2, y: 2, w: Math.min(28, W - 4), h: Math.min(6, H - 4),
        fontSize: 8, fontWeight: "700", fontFamily: "sans", align: "left",
        color: "#0f172a", bgColor: "transparent", radius: 0, visible: true
      };
    } else if (type === "barcode") {
      newEl = {
        id, type: "barcode", label: "Barcode", value: "{code}", format: state.design.data.barcodeFormat || "CODE128",
        x: 2, y: Math.max(2, H * 0.45), w: W - 4, h: Math.max(10, H * 0.45),
        barWidth: 1.5, displayValue: true, fontSize: 10, fgColor: "#000000", bgColor: "#ffffff", margin: 2, visible: true
      };
    } else if (type === "qrcode") {
      const sq = Math.max(10, Math.min(W, H) * 0.48);
      newEl = {
        id, type: "qrcode", label: "QR Code", value: "{code}",
        x: window.LF_EDITOR.roundMm(W - sq - 2), y: 2, w: window.LF_EDITOR.roundMm(sq), h: window.LF_EDITOR.roundMm(sq),
        fgColor: "#000000", bgColor: "#ffffff", visible: true
      };
    } else if (type === "line") {
      newEl = {
        id, type: "line", label: "Divider Line",
        x: 2, y: window.LF_EDITOR.roundMm(H / 2), w: W - 4, h: 0.45, color: "#0f172a", visible: true
      };
    } else if (type === "box") {
      newEl = {
        id, type: "box", label: "Frame Box",
        x: 2, y: 2, w: Math.min(20, W - 4), h: Math.min(12, H - 4),
        color: "#0f172a", bgColor: "transparent", borderWidth: 0.35, radius: 1, visible: true
      };
    } else if (type === "image") {
      const sz = Math.max(8, Math.min(W, H) * 0.35);
      newEl = {
        id, type: "image", label: "Logo Image", src: imageSrc,
        x: 2, y: 2, w: window.LF_EDITOR.roundMm(sz), h: window.LF_EDITOR.roundMm(sz), visible: true
      };
    }

    if (newEl) {
      state.design.elements.push(newEl);
      state.selectedElementId = id;
      pushHistory();
      renderAll();
      showToast(`Added ${newEl.label}`);
    }
  }

  /* ---------- Helpers ---------- */
  function readImageAsDataURL(file, cb) {
    const reader = new FileReader();
    reader.onload = () => cb(String(reader.result));
    reader.readAsDataURL(file);
  }

  function onEl(id, evt, fn) {
    const el = document.getElementById(id);
    if (el) el.addEventListener(evt, fn);
  }

  function setVal(id, val) {
    const el = document.getElementById(id);
    if (el) el.value = val ?? "";
  }

  function toHex(val, fallback) {
    if (!val || val === "transparent" || !/^#[0-9a-fA-F]{6}$/.test(val)) return fallback;
    return val;
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function escapeAttr(str) {
    return escapeHtml(str).replace(/"/g, "&quot;");
  }

  /* ---------- Boot ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    // Only boot full Studio on index.html (where #label-canvas exists)
    if (!document.getElementById("label-canvas")) return;

    // Restore last autosaved session OR apply deep-link ?template=<id> from SEO landing pages
    const urlParams = new URLSearchParams(location.search);
    const tplParam = urlParams.get("template");
    const matchedTpl = tplParam ? templates.find((t) => t.id === tplParam) : null;

    if (matchedTpl) {
      state.design = deepClone(matchedTpl);
      if (matchedTpl.sheetPresetId) {
        const sp = window.LF_PRESETS.SHEET_PRESETS.find((x) => x.id === matchedTpl.sheetPresetId);
        if (sp) Object.assign(state.sheet, { ...sp, presetId: sp.id });
      }
      state.selectedElementId = state.design.elements.find((e) => e.type === "barcode")?.id || state.design.elements[0]?.id || null;
    } else {
      try {
        const auto = localStorage.getItem(STORAGE_LAST_KEY);
        if (auto) {
          const parsed = JSON.parse(auto);
          if (parsed.design && Array.isArray(parsed.design.elements)) {
            state.design = parsed.design;
            if (parsed.sheet) state.sheet = parsed.sheet;
            state.selectedElementId = state.design.elements[0]?.id || null;
          }
        }
      } catch (_) {}
    }

    initEventListeners();
    renderTemplatesAndSaved();
    syncAllInputsFromState();
    window.LF_PRESETS.ensureDesignFontsLoaded(state.design, () => renderCanvas());
    pushHistory();
    renderAll();
  });
})();
