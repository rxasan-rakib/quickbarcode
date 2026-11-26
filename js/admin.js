/**
 * QuickBarcode — Clean Admin Traffic Dashboard Controller
 * Requires explicit passcode login on every open/refresh (strictly locked until authenticated).
 */
(function () {
  const LOCAL_EVENTS_KEY = "quickbarcode_analytics_events_v1";

  let isUnlocked = false;
  let currentRange = "7d";
  let eventFilter = "all";
  let rawEvents = [];
  let autoRefreshTimer = null;

  function getConfig() {
    return window.QB_ANALYTICS_CONFIG || {};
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
    }, 2200);
  }

  async function sha256Hex(str) {
    if (window.crypto && window.crypto.subtle) {
      const data = new TextEncoder().encode(str);
      const hashBuf = await window.crypto.subtle.digest("SHA-256", data);
      return Array.from(new Uint8Array(hashBuf))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    }
    return sha256Fallback(str);
  }

  function sha256Fallback(ascii) {
    const rightRotate = (v, a) => (v >>> a) | (v << (32 - a));
    const maxWord = Math.pow(2, 32);
    let result = "";
    const words = [];
    const asciiBitLength = ascii.length * 8;
    const hash = [];
    const k = [];
    let primeCounter = 0;
    const isComposite = {};
    for (let candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
        hash[primeCounter] = (Math.pow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (Math.pow(candidate, 1 / 3) * maxWord) | 0;
      }
    }
    ascii += "\x80";
    while ((ascii.length % 64) - 56) ascii += "\x00";
    for (let i = 0; i < ascii.length; i++) {
      const j = ascii.charCodeAt(i);
      words[i >> 2] |= j << (((3 - i) % 4) * 8);
    }
    words[words.length] = (asciiBitLength / maxWord) | 0;
    words[words.length] = asciiBitLength;
    for (let j = 0; j < words.length;) {
      const w = words.slice(j, (j += 16));
      const oldHash = hash.slice(0);
      for (let i = 0; i < 64; i++) {
        const w15 = w[i - 15], w2 = w[i - 2];
        const a = hash[0], e = hash[4];
        const temp1 =
          hash[7] +
          (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
          ((e & hash[5]) ^ (~e & hash[6])) +
          k[i] +
          (w[i] =
            i < 16
              ? w[i]
              : (w[i - 16] +
                  (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                  w[i - 7] +
                  (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) | 0);
        const temp2 =
          (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
          ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash.unshift((temp1 + temp2) | 0);
        hash[4] = (hash[4] + temp1) | 0;
      }
      for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
    }
    for (let i = 0; i < 8; i++) {
      for (let j = 3; j + 1; j--) {
        const b = (hash[i] >> (j * 8)) & 255;
        result += (b < 16 ? "0" : "") + b.toString(16);
      }
    }
    return result;
  }

  /* ---------- Auth Gate ---------- */
  function lockDashboard() {
    isUnlocked = false;
    if (autoRefreshTimer) {
      clearInterval(autoRefreshTimer);
      autoRefreshTimer = null;
    }
    const loginEl = document.getElementById("admin-login-screen");
    const dashEl = document.getElementById("admin-dashboard");
    if (dashEl) dashEl.hidden = true;
    if (loginEl) loginEl.hidden = false;
    document.getElementById("admin-passcode-input")?.focus();
  }

  function unlockDashboard() {
    isUnlocked = true;
    const loginEl = document.getElementById("admin-login-screen");
    const dashEl = document.getElementById("admin-dashboard");
    if (loginEl) loginEl.hidden = true;
    if (dashEl) dashEl.hidden = false;
    loadAndRender();
  }

  async function handleLoginSubmit(e) {
    e.preventDefault();
    const input = document.getElementById("admin-passcode-input");
    const errBox = document.getElementById("login-error");
    const pass = (input?.value || "").trim();
    const cfg = getConfig();
    if (!pass) return;

    const enteredHash = await sha256Hex(pass);
    if (enteredHash === (cfg.ADMIN_PASSCODE_SHA256 || "").toLowerCase()) {
      errBox.style.display = "none";
      input.value = "";
      unlockDashboard();
    } else {
      errBox.textContent = "Incorrect passcode. Please try again.";
      errBox.style.display = "block";
      input.select();
    }
  }

  /* ---------- Tab Switching ---------- */
  function switchTab(tabName) {
    document.querySelectorAll("[data-admin-tab]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.adminTab === tabName);
    });
    document.querySelectorAll(".admin-tab-view").forEach((v) => {
      v.classList.toggle("active", v.id === `view-${tabName}`);
    });
    setText("view-heading", tabName === "activity" ? "Live Visits & Activity" : "Traffic Overview");
  }

  /* ---------- Fetch Real Events ---------- */
  async function fetchRealEvents() {
    const cfg = getConfig();
    const pill = document.getElementById("status-pill");
    const pillText = document.getElementById("status-pill-text");

    if (cfg.PROVIDER === "supabase" && cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY) {
      const baseUrl = cfg.SUPABASE_URL.replace(/\/+$/, "");
      const query = `${baseUrl}/rest/v1/qb_analytics_events?select=*&order=created_at.desc&limit=5000`;
      try {
        const res = await fetch(query, {
          headers: {
            apikey: cfg.SUPABASE_ANON_KEY,
            Authorization: `Bearer ${cfg.SUPABASE_ANON_KEY}`
          }
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const rows = await res.json();
        pill.className = "mode-pill live";
        pillText.textContent = "Live Worldwide Traffic";
        return Array.isArray(rows) ? rows : [];
      } catch (_) {
        pill.className = "mode-pill local";
        pillText.textContent = "Local Browser Traffic";
        return loadLocalEvents();
      }
    }

    pill.className = "mode-pill live";
    pillText.textContent = "Real Local Traffic";
    return loadLocalEvents();
  }

  function loadLocalEvents() {
    try {
      const list = JSON.parse(localStorage.getItem(LOCAL_EVENTS_KEY) || "[]");
      return Array.isArray(list) ? list.slice().reverse() : [];
    } catch (_) {
      return [];
    }
  }

  function filterByRange(events, range) {
    if (range === "all") return events;
    const now = new Date();
    const cutoff =
      range === "today"
        ? new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
        : range === "7d"
        ? now.getTime() - 7 * 86400000
        : now.getTime() - 30 * 86400000;
    return events.filter((ev) => new Date(ev.created_at).getTime() >= cutoff);
  }

  /* ---------- Render Dashboard ---------- */
  async function loadAndRender() {
    if (!isUnlocked) return;
    const btn = document.getElementById("btn-refresh");
    if (btn) btn.disabled = true;
    rawEvents = await fetchRealEvents();
    renderAllViews();
    setText("last-updated-text", "Updated " + new Date().toLocaleTimeString());
    if (btn) btn.disabled = false;
  }

  function renderAllViews() {
    const filtered = filterByRange(rawEvents, currentRange);
    const pageviews = filtered.filter((e) => e.event_type === "pageview");
    const uniqueVisitors = new Set(filtered.map((e) => e.visitor_id)).size;
    const prints = filtered.filter((e) => e.event_type === "print").length;
    const exportsCount = filtered.filter((e) => ["pdf_export", "png_export", "svg_export"].includes(e.event_type)).length;

    const fiveMinAgo = Date.now() - 5 * 60 * 1000;
    const activeNow = new Set(
      rawEvents.filter((e) => new Date(e.created_at).getTime() >= fiveMinAgo).map((e) => e.visitor_id)
    ).size;

    setText("kpi-active", String(activeNow));
    setText("kpi-pageviews", pageviews.length.toLocaleString());
    setText("kpi-visitors-sub", `${uniqueVisitors.toLocaleString()} unique visitor${uniqueVisitors === 1 ? "" : "s"}`);
    setText("kpi-prints", prints.toLocaleString());
    setText("kpi-exports", exportsCount.toLocaleString());

    renderCSSChart(pageviews);
    renderBreakdown("list-top-pages", countBy(pageviews, (e) => e.page_path || "/"), "");
    renderBreakdown("list-referrers", countBy(pageviews, (e) => e.referrer || "Direct"), "green");
    renderBreakdown("list-devices", countBy(pageviews, (e) => `${e.device_type || "Desktop"} · ${e.browser || "Other"}`), "amber");
    renderBreakdown("list-actions", countBy(filtered, (e) => formatEventLabel(e.event_type)), "");
    renderRecentTable(filtered);
  }

  function renderCSSChart(pageviews) {
    const barsWrap = document.getElementById("traffic-chart-bars");
    const labelsWrap = document.getElementById("traffic-chart-labels");
    if (!barsWrap || !labelsWrap) return;

    const buckets = [];
    const now = new Date();

    if (currentRange === "today") {
      for (let h = 0; h < 24; h++) {
        buckets.push({ key: h, label: `${String(h).padStart(2, "0")}h`, views: 0, visitors: new Set() });
      }
      pageviews.forEach((ev) => {
        const b = buckets[new Date(ev.created_at).getHours()];
        if (b) {
          b.views++;
          b.visitors.add(ev.visitor_id);
        }
      });
    } else {
      const days = currentRange === "7d" ? 7 : currentRange === "30d" ? 15 : 14;
      for (let i = days - 1; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
        const label = d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
        buckets.push({ key, label, views: 0, visitors: new Set() });
      }
      const map = new Map(buckets.map((b) => [b.key, b]));
      pageviews.forEach((ev) => {
        const d = new Date(ev.created_at);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
        const b = map.get(key);
        if (b) {
          b.views++;
          b.visitors.add(ev.visitor_id);
        }
      });
    }

    const maxVal = Math.max(1, ...buckets.map((b) => b.views));

    barsWrap.innerHTML = buckets
      .map((b) => {
        const vPct = b.views > 0 ? Math.max(4, Math.round((b.views / maxVal) * 100)) : 0;
        const uPct = b.visitors.size > 0 ? Math.max(4, Math.round((b.visitors.size / maxVal) * 100)) : 0;
        return `
          <div class="chart-col">
            <div class="chart-tooltip">${escapeHtml(b.label)} · ${b.views} views, ${b.visitors.size} unique</div>
            <div class="chart-bar-pair">
              <div class="chart-bar views" style="height:${vPct}%"></div>
              <div class="chart-bar visitors" style="height:${uPct}%"></div>
            </div>
          </div>`;
      })
      .join("");

    labelsWrap.innerHTML = buckets
      .map((b, idx) => {
        const show = buckets.length <= 15 || idx % 3 === 0 || idx === buckets.length - 1;
        return `<div class="chart-x-label">${show ? escapeHtml(b.label) : ""}</div>`;
      })
      .join("");
  }

  function countBy(items, keyFn) {
    const map = new Map();
    items.forEach((item) => {
      const k = keyFn(item);
      map.set(k, (map.get(k) || 0) + 1);
    });
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }

  function renderBreakdown(id, entries, colorClass) {
    const el = document.getElementById(id);
    if (!el) return;
    if (entries.length === 0) {
      el.innerHTML = `<div class="empty-state">No visits recorded in this period yet.</div>`;
      return;
    }
    const total = entries.reduce((sum, [, c]) => sum + c, 0);
    const max = entries[0][1] || 1;
    el.innerHTML = entries
      .slice(0, 7)
      .map(([name, count]) => {
        const pct = Math.round((count / total) * 100);
        const w = Math.max(5, Math.round((count / max) * 100));
        return `
          <div>
            <div class="bar-item-head">
              <span class="bar-item-name" title="${escapeAttr(name)}">${escapeHtml(name)}</span>
              <span class="bar-item-val">${count.toLocaleString()} (${pct}%)</span>
            </div>
            <div class="bar-track"><div class="bar-fill ${colorClass}" style="width:${w}%"></div></div>
          </div>`;
      })
      .join("");
  }

  function renderRecentTable(events) {
    const tbody = document.getElementById("recent-events-body");
    if (!tbody) return;

    let list = events;
    if (eventFilter === "pageview") list = events.filter((e) => e.event_type === "pageview");
    else if (eventFilter === "print") list = events.filter((e) => e.event_type === "print");
    else if (eventFilter === "exports") list = events.filter((e) => ["pdf_export", "png_export", "svg_export"].includes(e.event_type));

    if (list.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="empty-state">No visits recorded yet. Open <a href="index.html">QuickBarcode</a> to record visits.</td></tr>`;
      return;
    }

    tbody.innerHTML = list
      .slice(0, 60)
      .map((ev) => {
        const timeStr = new Date(ev.created_at).toLocaleString(undefined, {
          month: "short", day: "numeric", hour: "2-digit", minute: "2-digit"
        });
        return `
          <tr>
            <td style="white-space:nowrap;font-family:var(--font-mono);font-size:0.78rem;">${escapeHtml(timeStr)}</td>
            <td><span class="ev-badge ev-${escapeAttr(ev.event_type || "pageview")}">${escapeHtml(formatEventLabel(ev.event_type))}</span></td>
            <td style="font-family:var(--font-mono);font-size:0.8rem;color:#111827;">${escapeHtml(ev.page_path || "/")}</td>
            <td>${escapeHtml(ev.referrer || "Direct")}</td>
            <td>${escapeHtml(ev.device_type || "Desktop")} / ${escapeHtml(ev.browser || "Other")}</td>
            <td style="font-size:0.8rem;color:#6b7280;">${escapeHtml(ev.meta || ev.timezone || "—")}</td>
          </tr>`;
      })
      .join("");
  }

  function formatEventLabel(t) {
    return { pageview: "Visit", print: "Printed", pdf_export: "PDF", png_export: "PNG", svg_export: "SVG" }[t] || t || "Event";
  }

  function exportCSV() {
    if (!isUnlocked) return;
    const filtered = filterByRange(rawEvents, currentRange);
    if (filtered.length === 0) {
      showToast("No traffic data to export yet");
      return;
    }
    const cols = ["created_at", "event_type", "page_path", "visitor_id", "referrer", "device_type", "browser", "timezone", "meta"];
    const lines = [cols.join(",")].concat(
      filtered.map((ev) => cols.map((c) => `"${String(ev[c] ?? "").replace(/"/g, '""')}"`).join(","))
    );
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `quickbarcode-traffic-${currentRange}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast("Exported traffic CSV");
  }

  function setText(id, val) { const el = document.getElementById(id); if (el) el.textContent = val; }
  function escapeHtml(s) { return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function escapeAttr(s) { return escapeHtml(s).replace(/"/g, "&quot;"); }

  /* ---------- Boot (Always Locked on Load) ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    lockDashboard();

    document.getElementById("admin-login-form")?.addEventListener("submit", handleLoginSubmit);

    document.querySelectorAll("[data-admin-tab]").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.adminTab));
    });

    document.querySelectorAll("[data-range]").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentRange = btn.dataset.range;
        document.querySelectorAll("[data-range]").forEach((b) => b.classList.toggle("active", b === btn));
        renderAllViews();
      });
    });

    document.getElementById("filter-event-type")?.addEventListener("change", (e) => {
      eventFilter = e.target.value;
      renderAllViews();
    });

    document.getElementById("btn-refresh")?.addEventListener("click", () => {
      loadAndRender();
      showToast("Traffic refreshed");
    });

    document.getElementById("btn-export-csv")?.addEventListener("click", exportCSV);
    document.getElementById("btn-logout")?.addEventListener("click", lockDashboard);

    document.getElementById("chk-autorefresh")?.addEventListener("change", (e) => {
      if (autoRefreshTimer) clearInterval(autoRefreshTimer);
      if (e.target.checked && isUnlocked) autoRefreshTimer = setInterval(loadAndRender, 30000);
    });
  });
})();
