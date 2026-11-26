/**
 * QuickBarcode — Lightweight Asynchronous Traffic & Event Tracker (~3KB)
 * Tracks real pageviews, unique visitors, referrers, device types, and studio print/export actions.
 * Works seamlessly with Supabase (live global traffic) or local browser mode (testing).
 */
window.QB_TRACKER = (function () {
  const LOCAL_EVENTS_KEY = "quickbarcode_analytics_events_v1";
  const VISITOR_ID_KEY = "quickbarcode_visitor_uid_v1";
  const OVERRIDE_CFG_KEY = "quickbarcode_analytics_override_v1";

  function getConfig() {
    const base = window.QB_ANALYTICS_CONFIG || {};
    try {
      const saved = JSON.parse(localStorage.getItem(OVERRIDE_CFG_KEY) || "null");
      if (saved && typeof saved === "object") {
        return { ...base, ...saved };
      }
    } catch (_) {}
    return base;
  }

  function getVisitorId() {
    try {
      let id = localStorage.getItem(VISITOR_ID_KEY);
      if (!id) {
        id = "v_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 10);
        localStorage.setItem(VISITOR_ID_KEY, id);
      }
      return id;
    } catch (_) {
      return "v_anon_" + Math.random().toString(36).slice(2, 8);
    }
  }

  function detectDevice() {
    const ua = navigator.userAgent || "";
    const w = window.innerWidth || 1280;
    if (/iPad|Tablet|PlayBook|Silk/i.test(ua) || (w >= 640 && w <= 1024 && "ontouchstart" in window)) {
      return "Tablet";
    }
    if (/Mobi|Android|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua) || w < 640) {
      return "Mobile";
    }
    return "Desktop";
  }

  function detectBrowser() {
    const ua = navigator.userAgent || "";
    if (/Edg\//i.test(ua)) return "Edge";
    if (/OPR\//i.test(ua)) return "Opera";
    if (/Chrome\//i.test(ua) && !/Edg\//i.test(ua)) return "Chrome";
    if (/Firefox\//i.test(ua)) return "Firefox";
    if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) return "Safari";
    return "Other";
  }

  function detectReferrerSource() {
    const ref = document.referrer || "";
    if (!ref) return "Direct";
    try {
      const host = new URL(ref).hostname.replace(/^www\./, "").toLowerCase();
      if (host === location.hostname.replace(/^www\./, "").toLowerCase()) return "Internal";
      if (host.includes("google.")) return "Google Search";
      if (host.includes("bing.")) return "Bing Search";
      if (host.includes("yahoo.")) return "Yahoo Search";
      if (host.includes("duckduckgo.")) return "DuckDuckGo";
      if (host.includes("facebook.") || host.includes("fb.")) return "Facebook";
      if (host.includes("youtube.") || host.includes("youtu.be")) return "YouTube";
      if (host.includes("instagram.")) return "Instagram";
      if (host.includes("tiktok.")) return "TikTok";
      if (host.includes("linkedin.")) return "LinkedIn";
      if (host.includes("t.co") || host.includes("twitter.") || host.includes("x.com")) return "X / Twitter";
      return host;
    } catch (_) {
      return "Direct";
    }
  }

  function normalizePagePath() {
    let p = location.pathname || "/";
    // Clean Windows file:// preview paths to readable page name
    const idx = p.lastIndexOf("/guides/");
    if (idx !== -1) return p.slice(idx);
    const fname = p.split("/").pop();
    if (!fname || fname === "index.html") return "/";
    return "/" + fname;
  }

  function buildEventPayload(eventType, meta) {
    let tz = "UTC";
    try {
      tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    } catch (_) {}

    return {
      event_type: eventType || "pageview",
      page_path: normalizePagePath(),
      visitor_id: getVisitorId(),
      referrer: detectReferrerSource(),
      device_type: detectDevice(),
      browser: detectBrowser(),
      timezone: tz,
      meta: meta ? String(meta).slice(0, 120) : "",
      created_at: new Date().toISOString()
    };
  }

  function saveLocalEvent(ev) {
    try {
      const list = JSON.parse(localStorage.getItem(LOCAL_EVENTS_KEY) || "[]");
      list.push(ev);
      // Keep latest 2000 events locally
      const trimmed = list.length > 2000 ? list.slice(list.length - 2000) : list;
      localStorage.setItem(LOCAL_EVENTS_KEY, JSON.stringify(trimmed));
    } catch (_) {}
  }

  function sendToSupabase(cfg, ev) {
    const url = `${cfg.SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/qb_analytics_events`;
    try {
      fetch(url, {
        method: "POST",
        keepalive: true,
        headers: {
          "Content-Type": "application/json",
          apikey: cfg.SUPABASE_ANON_KEY,
          Authorization: `Bearer ${cfg.SUPABASE_ANON_KEY}`,
          Prefer: "return=minimal"
        },
        body: JSON.stringify({
          event_type: ev.event_type,
          page_path: ev.page_path,
          visitor_id: ev.visitor_id,
          referrer: ev.referrer,
          device_type: ev.device_type,
          browser: ev.browser,
          timezone: ev.timezone,
          meta: ev.meta
        })
      }).catch(() => {});
    } catch (_) {}
  }

  function initGA4(cfg) {
    if (!cfg.GA4_MEASUREMENT_ID || !/^G-[A-Z0-9]+$/i.test(cfg.GA4_MEASUREMENT_ID)) return;
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(cfg.GA4_MEASUREMENT_ID)}`;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", cfg.GA4_MEASUREMENT_ID);
  }

  function isAdminPage() {
    return /qb-ctrl-9x7k4m2p\.html$/i.test(location.pathname);
  }

  function track(eventType, meta) {
    // Never track admin dashboard visits inside visitor analytics
    if (isAdminPage()) return;
    const cfg = getConfig();
    const ev = buildEventPayload(eventType, meta);

    // Always record locally as backup / instant local test visibility
    saveLocalEvent(ev);

    // If Supabase is configured, push real global event
    if (cfg.PROVIDER === "supabase" && cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY) {
      sendToSupabase(cfg, ev);
    }

    // Forward custom action to GA4 if enabled
    if (typeof window.gtag === "function" && eventType !== "pageview") {
      window.gtag("event", eventType, { event_label: meta || "" });
    }
  }

  // Auto-track pageview on public pages
  document.addEventListener("DOMContentLoaded", () => {
    if (isAdminPage()) return;
    const cfg = getConfig();
    initGA4(cfg);
    track("pageview", document.title || "");
  });

  return {
    track,
    getConfig,
    LOCAL_EVENTS_KEY,
    OVERRIDE_CFG_KEY
  };
})();
