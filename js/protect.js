/**
 * QuickBarcode — Client-Side Anti-Inspect & Source Protection
 * Blocks right-click inspect, DevTools / View-Source / Save shortcuts,
 * and shows a lock overlay if DevTools is opened via browser menu.
 * Preserves normal typing & paste inside input/textarea fields and never blocks SEO/AdSense bots.
 */
(function () {
  // Skip protection for search engine crawlers / Lighthouse / PageSpeed Insights so SEO & AdSense are never affected
  if (navigator.webdriver || /bot|crawler|spider|googlebot|bingbot|adsbot|mediapartners|lighthouse|pagespeed/i.test(navigator.userAgent || "")) {
    return;
  }

  // 1. Disable Right-Click Context Menu (allow inside text inputs/textareas for paste convenience)
  document.addEventListener("contextmenu", (e) => {
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    e.preventDefault();
  });

  // 2. Block F12, DevTools (Ctrl+Shift+I/J/C/K, Cmd+Opt+I/J/C), View-Source (Ctrl+U), Save Page (Ctrl+S)
  document.addEventListener("keydown", (e) => {
    const key = (e.key || "").toLowerCase();
    const ctrlOrMeta = e.ctrlKey || e.metaKey;

    if (e.key === "F12" || e.keyCode === 123) {
      e.preventDefault();
      e.stopPropagation();
      return false;
    }

    // Ctrl+Shift+I / J / C / K  or  Cmd+Option+I / J / C / U
    if ((ctrlOrMeta && e.shiftKey && ["i", "j", "c", "k"].includes(key)) ||
        (e.metaKey && e.altKey && ["i", "j", "c", "u"].includes(key))) {
      e.preventDefault();
      e.stopPropagation();
      return false;
    }

    // Ctrl+U (View Source) & Ctrl+S (Save Page)
    if (ctrlOrMeta && !e.shiftKey && (key === "u" || key === "s")) {
      e.preventDefault();
      e.stopPropagation();
      return false;
    }
  }, true);

  // 3. Detect Docked DevTools Opened via Browser Menu & Mask Screen Until Closed
  let overlay = null;
  let isPrinting = false;

  window.addEventListener("beforeprint", () => { isPrinting = true; });
  window.addEventListener("afterprint", () => { isPrinting = false; });

  function setBlockedUI(blocked) {
    if (blocked && !overlay) {
      overlay = document.createElement("div");
      overlay.id = "qb-inspect-shield";
      overlay.style.cssText = [
        "position:fixed",
        "inset:0",
        "z-index:2147483647",
        "background:#f6f8fb",
        "color:#111827",
        "display:flex",
        "align-items:center",
        "justify-content:center",
        "padding:24px",
        "text-align:center",
        "font-family:Inter,system-ui,-apple-system,sans-serif"
      ].join(";");
      overlay.innerHTML =
        '<div style="max-width:420px;background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:32px;box-shadow:0 12px 32px rgba(15,23,42,.08);">' +
        '<h2 style="margin:0 0 8px;font-size:20px;font-weight:800;">Developer Tools Restricted</h2>' +
        '<p style="margin:0;font-size:14px;color:#4b5563;line-height:1.55;">Please close Developer Tools to continue using QuickBarcode.</p>' +
        "</div>";
      document.documentElement.appendChild(overlay);
    } else if (!blocked && overlay) {
      overlay.remove();
      overlay = null;
    }
  }

  function checkDevTools() {
    if (isPrinting) return;
    // Only check on desktop viewports where outer/inner delta reliably indicates docked DevTools
    if (window.outerWidth < 768) {
      setBlockedUI(false);
      return;
    }
    const widthGap = window.outerWidth - window.innerWidth;
    const heightGap = window.outerHeight - window.innerHeight;
    const devtoolsOpen = widthGap > 180 || heightGap > 180;
    setBlockedUI(devtoolsOpen);
  }

  setInterval(checkDevTools, 700);
  window.addEventListener("resize", checkDevTools);
})();
