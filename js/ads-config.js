/**
 * QuickBarcode — Central Site & Google AdSense Configuration
 *
 * HOW TO ACTIVATE GOOGLE ADSENSE:
 * 1. Replace PUBLISHER_ID with your real AdSense Publisher ID (e.g., "ca-pub-1234567890123456").
 * 2. Replace each slot ID in AD_SLOTS with the ad unit IDs created in your AdSense dashboard.
 * 3. Update /ads.txt with the same publisher ID.
 * 4. Set ENABLE_ADS = true.
 */
window.SITE_ADS_CONFIG = {
  ENABLE_ADS: false,
  PUBLISHER_ID: "ca-pub-XXXXXXXXXXXXXXXX",
  AD_SLOTS: {
    studio_below: "1111111111",
    mid_content: "2222222222",
    article_top: "3333333333",
    article_bottom: "4444444444"
  }
};

(function initAdSense() {
  const cfg = window.SITE_ADS_CONFIG;
  if (!cfg || !cfg.ENABLE_ADS || !cfg.PUBLISHER_ID || cfg.PUBLISHER_ID.includes("XXXX")) {
    return;
  }

  // Dynamically load AdSense script asynchronously so it never blocks LCP
  const script = document.createElement("script");
  script.async = true;
  script.crossOrigin = "anonymous";
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(cfg.PUBLISHER_ID)}`;
  document.head.appendChild(script);

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".ad-slot[data-ad-slot-key]").forEach((container) => {
      const key = container.getAttribute("data-ad-slot-key");
      const slotId = cfg.AD_SLOTS[key];
      if (!slotId) return;

      container.classList.add("ad-live");
      container.innerHTML = "";

      const ins = document.createElement("ins");
      ins.className = "adsbygoogle";
      ins.style.display = "block";
      ins.setAttribute("data-ad-client", cfg.PUBLISHER_ID);
      ins.setAttribute("data-ad-slot", slotId);
      ins.setAttribute("data-ad-format", "auto");
      ins.setAttribute("data-full-width-responsive", "true");
      container.appendChild(ins);

      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch (e) {
        // Ad blocker or pending load — fail silently
      }
    });
  });
})();
