/**
 * QuickBarcode — Size Presets, Sheet Grids, Barcode Formats & Ready Templates
 * All internal physical dimensions are stored in millimeters (mm) for exact 1:1 printing.
 */
window.LF_PRESETS = (function () {
  const FONT_CATALOG = [
    // Modern Sans-Serif (10)
    { id: "sans", name: "Inter (Modern Clean)", category: "Modern Sans-Serif", family: '"Inter", system-ui, sans-serif', google: "Inter:ital,wght@0,400;0,600;0,700;0,800;1,400;1,700" },
    { id: "roboto", name: "Roboto", category: "Modern Sans-Serif", family: '"Roboto", Arial, sans-serif', google: "Roboto:ital,wght@0,400;0,500;0,700;0,900;1,400;1,700" },
    { id: "poppins", name: "Poppins", category: "Modern Sans-Serif", family: '"Poppins", sans-serif', google: "Poppins:ital,wght@0,400;0,600;0,700;0,800;1,400;1,700" },
    { id: "montserrat", name: "Montserrat", category: "Modern Sans-Serif", family: '"Montserrat", sans-serif', google: "Montserrat:ital,wght@0,400;0,600;0,700;0,800;1,400;1,700" },
    { id: "open-sans", name: "Open Sans", category: "Modern Sans-Serif", family: '"Open Sans", sans-serif', google: "Open+Sans:ital,wght@0,400;0,600;0,700;0,800;1,400;1,700" },
    { id: "lato", name: "Lato", category: "Modern Sans-Serif", family: '"Lato", sans-serif', google: "Lato:ital,wght@0,400;0,700;0,900;1,400;1,700" },
    { id: "nunito", name: "Nunito", category: "Modern Sans-Serif", family: '"Nunito", sans-serif', google: "Nunito:ital,wght@0,400;0,600;0,700;0,800;1,400;1,700" },
    { id: "plus-jakarta", name: "Plus Jakarta Sans", category: "Modern Sans-Serif", family: '"Plus Jakarta Sans", sans-serif', google: "Plus+Jakarta+Sans:wght@400;600;700;800" },
    { id: "dm-sans", name: "DM Sans", category: "Modern Sans-Serif", family: '"DM Sans", sans-serif', google: "DM+Sans:wght@400;500;700;800" },
    { id: "work-sans", name: "Work Sans", category: "Modern Sans-Serif", family: '"Work Sans", sans-serif', google: "Work+Sans:wght@400;600;700;800" },

    // Condensed & Price Tag (8)
    { id: "oswald", name: "Oswald (Retail Bold)", category: "Condensed & Price Tag", family: '"Oswald", sans-serif', google: "Oswald:wght@400;500;600;700" },
    { id: "roboto-condensed", name: "Roboto Condensed", category: "Condensed & Price Tag", family: '"Roboto Condensed", sans-serif', google: "Roboto+Condensed:wght@400;600;700;800" },
    { id: "barlow-condensed", name: "Barlow Condensed", category: "Condensed & Price Tag", family: '"Barlow Condensed", sans-serif', google: "Barlow+Condensed:wght@400;600;700;800" },
    { id: "bebas-neue", name: "Bebas Neue (All-Caps)", category: "Condensed & Price Tag", family: '"Bebas Neue", sans-serif', google: "Bebas+Neue" },
    { id: "anton", name: "Anton (Heavy Price)", category: "Condensed & Price Tag", family: '"Anton", sans-serif', google: "Anton" },
    { id: "archivo-narrow", name: "Archivo Narrow", category: "Condensed & Price Tag", family: '"Archivo Narrow", sans-serif', google: "Archivo+Narrow:wght@400;600;700" },
    { id: "fjalla-one", name: "Fjalla One", category: "Condensed & Price Tag", family: '"Fjalla One", sans-serif', google: "Fjalla+One" },
    { id: "teko", name: "Teko (Tall Compact)", category: "Condensed & Price Tag", family: '"Teko", sans-serif', google: "Teko:wght@400;600;700" },

    // Elegant & Fashion Serif (7)
    { id: "serif", name: "Georgia (Classic Serif)", category: "Elegant & Fashion Serif", family: 'Georgia, "Times New Roman", Times, serif', google: null },
    { id: "playfair", name: "Playfair Display", category: "Elegant & Fashion Serif", family: '"Playfair Display", Georgia, serif', google: "Playfair+Display:ital,wght@0,400;0,600;0,700;0,800;1,400;1,700" },
    { id: "merriweather", name: "Merriweather", category: "Elegant & Fashion Serif", family: '"Merriweather", Georgia, serif', google: "Merriweather:wght@400;700;900" },
    { id: "lora", name: "Lora", category: "Elegant & Fashion Serif", family: '"Lora", Georgia, serif', google: "Lora:ital,wght@0,400;0,600;0,700;1,400" },
    { id: "cinzel", name: "Cinzel (Luxury / Jewelry)", category: "Elegant & Fashion Serif", family: '"Cinzel", Georgia, serif', google: "Cinzel:wght@400;600;700;800" },
    { id: "cormorant", name: "Cormorant Garamond", category: "Elegant & Fashion Serif", family: '"Cormorant Garamond", Georgia, serif', google: "Cormorant+Garamond:wght@400;600;700" },
    { id: "libre-baskerville", name: "Libre Baskerville", category: "Elegant & Fashion Serif", family: '"Libre Baskerville", Georgia, serif', google: "Libre+Baskerville:wght@400;700" },

    // Monospace & Barcode OCR (6)
    { id: "mono", name: "JetBrains Mono", category: "Monospace & Barcode OCR", family: '"JetBrains Mono", monospace', google: "JetBrains+Mono:wght@400;600;700;800" },
    { id: "roboto-mono", name: "Roboto Mono", category: "Monospace & Barcode OCR", family: '"Roboto Mono", monospace', google: "Roboto+Mono:wght@400;600;700" },
    { id: "ibm-plex-mono", name: "IBM Plex Mono", category: "Monospace & Barcode OCR", family: '"IBM Plex Mono", monospace', google: "IBM+Plex+Mono:wght@400;600;700" },
    { id: "space-mono", name: "Space Mono", category: "Monospace & Barcode OCR", family: '"Space Mono", monospace', google: "Space+Mono:wght@400;700" },
    { id: "fira-code", name: "Fira Code", category: "Monospace & Barcode OCR", family: '"Fira Code", monospace', google: "Fira+Code:wght@400;600;700" },
    { id: "source-code-pro", name: "Source Code Pro", category: "Monospace & Barcode OCR", family: '"Source Code Pro", monospace', google: "Source+Code+Pro:wght@400;600;700;800" },

    // Display, Boutique & Script (5)
    { id: "raleway", name: "Raleway", category: "Display & Boutique", family: '"Raleway", sans-serif', google: "Raleway:wght@400;600;700;800" },
    { id: "quicksand", name: "Quicksand (Rounded)", category: "Display & Boutique", family: '"Quicksand", sans-serif', google: "Quicksand:wght@400;600;700" },
    { id: "righteous", name: "Righteous", category: "Display & Boutique", family: '"Righteous", sans-serif', google: "Righteous" },
    { id: "pacifico", name: "Pacifico (Script)", category: "Display & Boutique", family: '"Pacifico", cursive', google: "Pacifico" },
    { id: "dancing-script", name: "Dancing Script", category: "Display & Boutique", family: '"Dancing Script", cursive', google: "Dancing+Script:wght@500;700" },

    // Bangla / Bengali & System Classic (4)
    { id: "hind-siliguri", name: "Hind Siliguri (Bangla + EN)", category: "Bangla & Classic System", family: '"Hind Siliguri", sans-serif', google: "Hind+Siliguri:wght@400;600;700" },
    { id: "noto-bengali", name: "Noto Sans Bengali (Bangla)", category: "Bangla & Classic System", family: '"Noto Sans Bengali", sans-serif', google: "Noto+Sans+Bengali:wght@400;600;700;800" },
    { id: "tiro-bangla", name: "Tiro Bangla (Bangla Serif)", category: "Bangla & Classic System", family: '"Tiro Bangla", serif', google: "Tiro+Bangla" },
    { id: "arial", name: "Arial / Helvetica (Classic)", category: "Bangla & Classic System", family: 'Arial, Helvetica, sans-serif', google: null }
  ];

  const loadedFonts = new Set(["sans", "mono", "serif", "arial"]);

  function getFontSpec(fontId) {
    return FONT_CATALOG.find((f) => f.id === fontId) || FONT_CATALOG[0];
  }

  function ensureFontLoaded(fontId, onReady) {
    const spec = getFontSpec(fontId);
    if (!spec || !spec.google || loadedFonts.has(spec.id)) {
      if (onReady) onReady();
      return;
    }
    loadedFonts.add(spec.id);
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = `https://fonts.googleapis.com/css2?family=${spec.google}&display=swap`;
    link.onload = () => {
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => { if (onReady) onReady(); });
      } else if (onReady) {
        onReady();
      }
    };
    document.head.appendChild(link);
  }

  function ensureDesignFontsLoaded(design, onReady) {
    if (!design || !Array.isArray(design.elements)) return;
    const pending = new Set();
    design.elements.forEach((el) => {
      if (el.fontFamily) pending.add(el.fontFamily);
      if (el.textFont) pending.add(el.textFont);
    });
    pending.forEach((fid) => ensureFontLoaded(fid, onReady));
  }

  const BARCODE_FORMATS = [
    { id: "CODE128", name: "Code 128 (Auto — Recommended)", sample: "SKU-2026-0048", desc: "Alphanumeric, compact, universal for retail, logistics & inventory." },
    { id: "EAN13", name: "EAN-13 (International Retail)", sample: "8901234567890", desc: "12 or 13 digits (auto check-digit). Standard for supermarkets & POS." },
    { id: "EAN8", name: "EAN-8 (Compact Retail)", sample: "96385074", desc: "7 or 8 digits. Ideal for small packages & cosmetics." },
    { id: "UPC", name: "UPC-A (US / Canada Retail)", sample: "036000291452", desc: "11 or 12 digits (auto check-digit). North American retail standard." },
    { id: "CODE39", name: "Code 39 (Industrial / Asset)", sample: "ASSET-4092", desc: "Uppercase A-Z, 0-9, and - . $ / + % space." },
    { id: "ITF14", name: "ITF-14 (Carton / Box)", sample: "10012345678902", desc: "13 or 14 digits. Used on corrugated shipping cartons." },
    { id: "codabar", name: "Codabar (Library / Lab)", sample: "A40156B", desc: "Digits plus -$:/.+ used in blood banks, libraries & couriers." },
    { id: "MSI", name: "MSI Plessey (Warehouse Shelf)", sample: "1234567890", desc: "Numeric-only shelf & warehouse inventory barcode." },
    { id: "pharmacode", name: "Pharmacode (Pharmaceutical)", sample: "123456", desc: "Integer 3 to 131070 for pharmaceutical packaging control." }
  ];

  const THERMAL_PRESETS = [
    { id: "t-50x30", name: "50 × 30 mm", tag: "Retail Standard", w: 50, h: 30 },
    { id: "t-40x30", name: "40 × 30 mm", tag: "Compact Price", w: 40, h: 30 },
    { id: "t-58x40", name: "58 × 40 mm", tag: "Supermarket", w: 58, h: 40 },
    { id: "t-38x25", name: "38 × 25 mm", tag: "Pharmacy / Mini", w: 38, h: 25 },
    { id: "t-60x40", name: "60 × 40 mm", tag: "Food / Bakery", w: 60, h: 40 },
    { id: "t-70x40", name: "70 × 40 mm", tag: "Garments / Box", w: 70, h: 40 },
    { id: "t-100x50", name: "100 × 50 mm", tag: "Warehouse (4×2\")", w: 100, h: 50 },
    { id: "t-100x150", name: "100 × 150 mm", tag: "Shipping (4×6\")", w: 100, h: 150 },
    { id: "t-30x20", name: "30 × 20 mm", tag: "Jewelry / Micro", w: 30, h: 20 },
    { id: "t-50x50", name: "50 × 50 mm", tag: "Square QR", w: 50, h: 50 }
  ];

  const SHEET_PRESETS = [
    {
      id: "a4-3x8",
      name: "A4 • 24/sheet (3×8)",
      tag: "70 × 37 mm",
      pageW: 210, pageH: 297,
      cols: 3, rows: 8,
      marginTop: 0.5, marginBottom: 0.5, marginLeft: 0, marginRight: 0,
      gapX: 0, gapY: 0
    },
    {
      id: "a4-3x7",
      name: "A4 • 21/sheet (3×7)",
      tag: "63.5 × 38.1 mm",
      pageW: 210, pageH: 297,
      cols: 3, rows: 7,
      marginTop: 15.15, marginBottom: 15.15, marginLeft: 7.25, marginRight: 7.25,
      gapX: 2.5, gapY: 0
    },
    {
      id: "a4-4x10",
      name: "A4 • 40/sheet (4×10)",
      tag: "48.5 × 25.4 mm",
      pageW: 210, pageH: 297,
      cols: 4, rows: 10,
      marginTop: 21.5, marginBottom: 21.5, marginLeft: 8, marginRight: 8,
      gapX: 0, gapY: 0
    },
    {
      id: "a4-5x13",
      name: "A4 • 65/sheet (5×13)",
      tag: "38.1 × 21.2 mm",
      pageW: 210, pageH: 297,
      cols: 5, rows: 13,
      marginTop: 10.7, marginBottom: 10.7, marginLeft: 4.75, marginRight: 4.75,
      gapX: 2.5, gapY: 0
    },
    {
      id: "a4-2x5",
      name: "A4 • 10/sheet (2×5)",
      tag: "99.1 × 57 mm",
      pageW: 210, pageH: 297,
      cols: 2, rows: 5,
      marginTop: 6, marginBottom: 6, marginLeft: 4.7, marginRight: 4.7,
      gapX: 2.4, gapY: 0
    },
    {
      id: "letter-5160",
      name: "US Letter • Avery 5160",
      tag: "3×10 (66.7×25.4mm)",
      pageW: 215.9, pageH: 279.4,
      cols: 3, rows: 10,
      marginTop: 12.7, marginBottom: 12.7, marginLeft: 4.8, marginRight: 4.8,
      gapX: 3.1, gapY: 0
    },
    {
      id: "letter-5163",
      name: "US Letter • Avery 5163",
      tag: "2×5 (101.6×50.8mm)",
      pageW: 215.9, pageH: 279.4,
      cols: 2, rows: 5,
      marginTop: 12.7, marginBottom: 12.7, marginLeft: 4, marginRight: 4,
      gapX: 4.7, gapY: 0
    },
    {
      id: "a4-2x2",
      name: "A4 • 4/sheet Shipping",
      tag: "100 × 140 mm",
      pageW: 210, pageH: 297,
      cols: 2, rows: 2,
      marginTop: 7, marginBottom: 7, marginLeft: 4, marginRight: 4,
      gapX: 2, gapY: 3
    }
  ];

  function createStarterTemplates() {
    return [
      {
        id: "retail-price",
        name: "Retail Price & Barcode Tag",
        category: "Retail",
        accent: "#0f172a",
        desc: "Classic 50×30mm thermal sticker with store name, product title, Code 128 barcode & bold price badge.",
        tag: "50×30mm",
        printMode: "thermal",
        widthMm: 50,
        heightMm: 30,
        bgColor: "#ffffff",
        borderEnabled: false,
        borderWidthMm: 0.3,
        borderColor: "#0f172a",
        borderRadiusMm: 1.2,
        data: {
          code: "SKU-2026-0048",
          barcodeFormat: "CODE128",
          title: "Premium Cotton T-Shirt",
          subtitle: "Size: L • Navy Blue",
          price: "24.99",
          currency: "$",
          brand: "URBAN THREADS CO."
        },
        elements: [
          { id: "el-brand", type: "text", label: "Brand / Store", text: "{brand}", x: 2, y: 1.4, w: 30, h: 3.6, fontSize: 6.5, fontWeight: "700", fontFamily: "montserrat", align: "left", color: "#475569", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-price", type: "text", label: "Price Tag", text: "{currency}{price}", x: 32.5, y: 1.2, w: 15.5, h: 6.2, fontSize: 10.5, fontWeight: "800", fontFamily: "oswald", align: "center", color: "#ffffff", bgColor: "#0f172a", radius: 1.2, visible: true },
          { id: "el-title", type: "text", label: "Product Title", text: "{title}", x: 2, y: 5.0, w: 30, h: 4.5, fontSize: 8.5, fontWeight: "800", fontFamily: "sans", align: "left", color: "#0f172a", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-sub", type: "text", label: "Subtitle / Variant", text: "{subtitle}", x: 2, y: 9.4, w: 46, h: 3.4, fontSize: 6.5, fontWeight: "500", fontFamily: "sans", align: "left", color: "#334155", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-barcode", type: "barcode", label: "Barcode", value: "{code}", format: "CODE128", x: 2, y: 13.2, w: 46, h: 15.2, barWidth: 1.6, displayValue: true, fontSize: 11, fgColor: "#000000", bgColor: "#ffffff", margin: 2, visible: true }
        ]
      },
      {
        id: "split-tone-retail",
        name: "Split-Tone Modern Price Badge",
        category: "Retail",
        accent: "#1e293b",
        desc: "Unique dark left sidebar for brand & price paired with crisp white barcode panel on the right.",
        tag: "55×32mm",
        printMode: "thermal",
        widthMm: 55,
        heightMm: 32,
        bgColor: "#ffffff",
        borderEnabled: true,
        borderWidthMm: 0.35,
        borderColor: "#0f172a",
        borderRadiusMm: 1.5,
        data: {
          code: "MOD-77410",
          barcodeFormat: "CODE128",
          title: "Minimalist Ceramic Mug",
          subtitle: "Matte White • 350ml",
          price: "16.50",
          currency: "$",
          brand: "NORDIC HOME"
        },
        elements: [
          { id: "el-sidebg", type: "box", label: "Left Dark Panel", x: 0, y: 0, w: 17.5, h: 32, color: "#0f172a", bgColor: "#0f172a", borderWidth: 0.1, radius: 0, visible: true },
          { id: "el-brand", type: "text", label: "Brand", text: "{brand}", x: 1.2, y: 3, w: 15, h: 8, fontSize: 6.5, fontWeight: "700", fontFamily: "montserrat", align: "center", uppercase: true, color: "#94a3b8", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-div", type: "line", label: "Accent Rule", x: 3.5, y: 13, w: 10.5, h: 0.4, color: "#38bdf8", visible: true },
          { id: "el-price", type: "text", label: "Bold Price", text: "{currency}{price}", x: 1, y: 16, w: 15.5, h: 10, fontSize: 11.5, fontWeight: "700", fontFamily: "oswald", align: "center", color: "#ffffff", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-title", type: "text", label: "Product Name", text: "{title}", x: 19.5, y: 2.5, w: 33.5, h: 5.5, fontSize: 8.5, fontWeight: "800", fontFamily: "poppins", align: "left", color: "#0f172a", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-sub", type: "text", label: "Variant", text: "{subtitle}", x: 19.5, y: 8.2, w: 33.5, h: 4, fontSize: 6.5, fontWeight: "500", fontFamily: "sans", align: "left", color: "#64748b", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-barcode", type: "barcode", label: "Barcode", value: "{code}", format: "CODE128", x: 19.5, y: 13.5, w: 33.5, h: 16, barWidth: 1.4, displayValue: true, fontSize: 10, fgColor: "#000000", bgColor: "#ffffff", margin: 2, visible: true }
        ]
      },
      {
        id: "flash-sale-promo",
        name: "Bold Flash Sale / Offer Tag",
        category: "Retail",
        accent: "#dc2626",
        desc: "High-impact red header promotion sticker with heavy Anton price typography & Code 128 barcode.",
        tag: "58×40mm",
        printMode: "thermal",
        widthMm: 58,
        heightMm: 40,
        bgColor: "#ffffff",
        borderEnabled: true,
        borderWidthMm: 0.4,
        borderColor: "#dc2626",
        borderRadiusMm: 1.5,
        data: {
          code: "SALE-2026-99",
          barcodeFormat: "CODE128",
          title: "Winter Fleece Hoodie",
          subtitle: "WAS $45.00 • SAVE 35%",
          price: "29.00",
          currency: "$",
          brand: "SPECIAL OFFER"
        },
        elements: [
          { id: "el-banner", type: "text", label: "Promo Banner", text: "★ {brand} ★", x: 0, y: 0, w: 58, h: 7.5, fontSize: 10.5, fontWeight: "700", fontFamily: "bebas-neue", align: "center", color: "#ffffff", bgColor: "#dc2626", radius: 0, visible: true },
          { id: "el-title", type: "text", label: "Item Title", text: "{title}", x: 2.5, y: 8.8, w: 34, h: 5.5, fontSize: 9, fontWeight: "800", fontFamily: "poppins", align: "left", color: "#0f172a", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-sub", type: "text", label: "Discount Info", text: "{subtitle}", x: 2.5, y: 14.3, w: 34, h: 4, fontSize: 6.8, fontWeight: "700", fontFamily: "roboto-condensed", align: "left", color: "#dc2626", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-price", type: "text", label: "Sale Price", text: "{currency}{price}", x: 37.5, y: 9.2, w: 18, h: 9.2, fontSize: 13.5, fontWeight: "400", fontFamily: "anton", align: "center", color: "#ffffff", bgColor: "#0f172a", radius: 1.5, visible: true },
          { id: "el-barcode", type: "barcode", label: "Barcode", value: "{code}", format: "CODE128", x: 3.5, y: 20, w: 51, h: 17.8, barWidth: 1.7, displayValue: true, fontSize: 11, fgColor: "#000000", bgColor: "#ffffff", margin: 2, visible: true }
        ]
      },
      {
        id: "supermarket-ean13",
        name: "Supermarket EAN-13 Sticker",
        category: "Retail",
        accent: "#059669",
        desc: "58×40mm POS-ready grocery label with EAN-13 check-digit barcode, MRP & weight/expiry line.",
        tag: "58×40mm",
        printMode: "thermal",
        widthMm: 58,
        heightMm: 40,
        bgColor: "#ffffff",
        borderEnabled: true,
        borderWidthMm: 0.35,
        borderColor: "#0f172a",
        borderRadiusMm: 1.5,
        data: {
          code: "8901234567890",
          barcodeFormat: "EAN13",
          title: "Organic Arabica Coffee 250g",
          subtitle: "PKD: 11/2026 • EXP: 11/2027",
          price: "450",
          currency: "৳",
          brand: "FRESH MART SUPERSTORE"
        },
        elements: [
          { id: "el-brand", type: "text", label: "Store Header", text: "{brand}", x: 2.5, y: 2, w: 53, h: 4.2, fontSize: 7.5, fontWeight: "800", fontFamily: "montserrat", align: "center", color: "#0f172a", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-line1", type: "line", label: "Divider Line", x: 3, y: 6.6, w: 52, h: 0.5, color: "#0f172a", visible: true },
          { id: "el-title", type: "text", label: "Product Name", text: "{title}", x: 2.5, y: 7.8, w: 53, h: 5.5, fontSize: 9.5, fontWeight: "800", fontFamily: "sans", align: "center", color: "#0f172a", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-sub", type: "text", label: "Batch / Expiry", text: "{subtitle}", x: 2.5, y: 13.5, w: 33, h: 4.5, fontSize: 7, fontWeight: "600", fontFamily: "sans", align: "left", color: "#334155", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-price", type: "text", label: "MRP Price", text: "MRP {currency}{price}", x: 36, y: 13, w: 19.5, h: 5.5, fontSize: 9.5, fontWeight: "800", fontFamily: "oswald", align: "center", color: "#ffffff", bgColor: "#0f172a", radius: 1, visible: true },
          { id: "el-barcode", type: "barcode", label: "EAN-13 Barcode", value: "{code}", format: "EAN13", x: 4, y: 19.6, w: 50, h: 18.4, barWidth: 1.8, displayValue: true, fontSize: 12, fgColor: "#000000", bgColor: "#ffffff", margin: 3, visible: true }
        ]
      },
      {
        id: "bookstore-isbn",
        name: "Bookstore / ISBN Price Label",
        category: "Retail",
        accent: "#1d4ed8",
        desc: "Publishing & library sticker featuring Merriweather serif title, edition subtitle & EAN-13 ISBN.",
        tag: "50×30mm",
        printMode: "thermal",
        widthMm: 50,
        heightMm: 30,
        bgColor: "#ffffff",
        borderEnabled: true,
        borderWidthMm: 0.3,
        borderColor: "#cbd5e1",
        borderRadiusMm: 1,
        data: {
          code: "9780143127741",
          barcodeFormat: "EAN13",
          title: "Atomic Productivity",
          subtitle: "Paperback • 2nd Edition",
          price: "18.95",
          currency: "$",
          brand: "CHAPTER ONE BOOKS"
        },
        elements: [
          { id: "el-brand", type: "text", label: "Bookshop", text: "{brand}", x: 2, y: 1.2, w: 32, h: 3.3, fontSize: 5.8, fontWeight: "700", fontFamily: "montserrat", align: "left", color: "#1d4ed8", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-price", type: "text", label: "Cover Price", text: "{currency}{price}", x: 34.5, y: 1.2, w: 13.5, h: 5.8, fontSize: 9.5, fontWeight: "700", fontFamily: "oswald", align: "center", color: "#ffffff", bgColor: "#1d4ed8", radius: 1, visible: true },
          { id: "el-title", type: "text", label: "Book Title", text: "{title}", x: 2, y: 4.5, w: 32, h: 4.5, fontSize: 8.2, fontWeight: "700", fontFamily: "merriweather", align: "left", color: "#0f172a", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-sub", type: "text", label: "Edition", text: "{subtitle}", x: 2, y: 9.1, w: 46, h: 3.2, fontSize: 6.2, fontWeight: "500", fontFamily: "lora", italic: true, align: "left", color: "#475569", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-barcode", type: "barcode", label: "ISBN Barcode", value: "{code}", format: "EAN13", x: 3, y: 12.8, w: 44, h: 15.6, barWidth: 1.6, displayValue: true, fontSize: 10.5, fgColor: "#000000", bgColor: "#ffffff", margin: 2, visible: true }
        ]
      },
      {
        id: "bangla-supershop",
        name: "Bangla Super Shop MRP (বাংলা)",
        category: "Bangla & Local",
        accent: "#047857",
        desc: "Bangladeshi retail & grocery label with Hind Siliguri Bangla font, ৳ MRP badge & EAN-13.",
        tag: "58×40mm",
        printMode: "thermal",
        widthMm: 58,
        heightMm: 40,
        bgColor: "#ffffff",
        borderEnabled: true,
        borderWidthMm: 0.4,
        borderColor: "#047857",
        borderRadiusMm: 1.5,
        data: {
          code: "8941100512340",
          barcodeFormat: "EAN13",
          title: "প্রিমিয়াম মিনিকেট চাল ১ কেজি",
          subtitle: "উৎপাদন: ১১/২৬ • মেয়াদ: ১১/২৭",
          price: "৮৫",
          currency: "৳",
          brand: "স্বপ্ন বাজার সুপারশপ"
        },
        elements: [
          { id: "el-brand", type: "text", label: "দোকানের নাম", text: "{brand}", x: 0, y: 0, w: 58, h: 6.8, fontSize: 9.5, fontWeight: "700", fontFamily: "hind-siliguri", align: "center", color: "#ffffff", bgColor: "#047857", radius: 0, visible: true },
          { id: "el-title", type: "text", label: "পণ্যের নাম", text: "{title}", x: 2.5, y: 7.8, w: 53, h: 5.5, fontSize: 9.5, fontWeight: "700", fontFamily: "hind-siliguri", align: "center", color: "#0f172a", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-sub", type: "text", label: "মেয়াদ / ব্যাচ", text: "{subtitle}", x: 2.5, y: 13.6, w: 34, h: 4.6, fontSize: 6.8, fontWeight: "600", fontFamily: "hind-siliguri", align: "left", color: "#334155", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-price", type: "text", label: "মূল্য", text: "মূল্য {currency}{price}", x: 37, y: 13.2, w: 18.5, h: 5.4, fontSize: 9, fontWeight: "700", fontFamily: "hind-siliguri", align: "center", color: "#ffffff", bgColor: "#0f172a", radius: 1, visible: true },
          { id: "el-barcode", type: "barcode", label: "বারকোড", value: "{code}", format: "EAN13", x: 4, y: 19.6, w: 50, h: 18.4, barWidth: 1.8, displayValue: true, fontSize: 12, fgColor: "#000000", bgColor: "#ffffff", margin: 3, visible: true }
        ]
      },
      {
        id: "bangla-fashion-tag",
        name: "Bangla Panjabi / Boutique Tag (বাংলা)",
        category: "Bangla & Local",
        accent: "#7c2d12",
        desc: "Elegant 40×60mm Bengali boutique vertical hangtag with Tiro Bangla & Hind Siliguri typography.",
        tag: "40×60mm",
        printMode: "thermal",
        widthMm: 40,
        heightMm: 60,
        bgColor: "#fffdf9",
        borderEnabled: true,
        borderWidthMm: 0.45,
        borderColor: "#7c2d12",
        borderRadiusMm: 2,
        data: {
          code: "DESHI-L-2048",
          barcodeFormat: "CODE128",
          title: "এক্সক্লুসিভ কটন পাঞ্জাবি",
          subtitle: "সাইজ: L  •  রং: নেভি ব্লু",
          price: "১,৮৫০",
          currency: "৳ ",
          brand: "ঐতিহ্য ফ্যাশন হাউস"
        },
        elements: [
          { id: "el-brand", type: "text", label: "ফ্যাশন ব্র্যান্ড", text: "{brand}", x: 2.5, y: 5.5, w: 35, h: 7, fontSize: 10.5, fontWeight: "700", fontFamily: "tiro-bangla", align: "center", color: "#7c2d12", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-line1", type: "line", label: "বর্ডার লাইন", x: 6, y: 13.5, w: 28, h: 0.45, color: "#7c2d12", visible: true },
          { id: "el-title", type: "text", label: "পোশাকের নাম", text: "{title}", x: 2.5, y: 15.8, w: 35, h: 7.5, fontSize: 9, fontWeight: "700", fontFamily: "hind-siliguri", align: "center", color: "#1c1917", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-sub", type: "text", label: "সাইজ ও রং", text: "{subtitle}", x: 3, y: 24.2, w: 34, h: 5.5, fontSize: 7.2, fontWeight: "600", fontFamily: "hind-siliguri", align: "center", color: "#44403c", bgColor: "#f5f0e8", radius: 1, visible: true },
          { id: "el-barcode", type: "barcode", label: "SKU বারকোড", value: "{code}", format: "CODE128", x: 2.5, y: 31.8, w: 35, h: 15.2, barWidth: 1.4, displayValue: true, fontSize: 10, fgColor: "#000000", bgColor: "#ffffff", margin: 2, visible: true },
          { id: "el-price", type: "text", label: "মূল্য", text: "{currency}{price}", x: 4, y: 49, w: 32, h: 7.8, fontSize: 13.5, fontWeight: "700", fontFamily: "hind-siliguri", align: "center", color: "#ffffff", bgColor: "#7c2d12", radius: 1.5, visible: true }
        ]
      },
      {
        id: "garment-hangtag",
        name: "Clothing / Garment Hangtag",
        category: "Fashion",
        accent: "#18181b",
        desc: "40×60mm vertical fashion tag with Brand, Style, Size box, Price & crisp Code 128 barcode.",
        tag: "40×60mm",
        printMode: "thermal",
        widthMm: 40,
        heightMm: 60,
        bgColor: "#ffffff",
        borderEnabled: true,
        borderWidthMm: 0.4,
        borderColor: "#0f172a",
        borderRadiusMm: 2,
        data: {
          code: "APP-XL-90421",
          barcodeFormat: "CODE128",
          title: "Slim Fit Denim Jacket",
          subtitle: "SIZE: XL  |  COLOR: INDIGO",
          price: "59.00",
          currency: "$",
          brand: "ATELIER STUDIO"
        },
        elements: [
          { id: "el-brand", type: "text", label: "Fashion Brand", text: "{brand}", x: 3, y: 6, w: 34, h: 6, fontSize: 10, fontWeight: "700", fontFamily: "cinzel", align: "center", color: "#0f172a", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-line1", type: "line", label: "Rule", x: 6, y: 13, w: 28, h: 0.5, color: "#0f172a", visible: true },
          { id: "el-title", type: "text", label: "Garment Style", text: "{title}", x: 3, y: 15.5, w: 34, h: 8, fontSize: 8.5, fontWeight: "700", fontFamily: "poppins", align: "center", color: "#0f172a", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-sub", type: "text", label: "Size & Color", text: "{subtitle}", x: 3, y: 24.5, w: 34, h: 5.5, fontSize: 6.8, fontWeight: "700", fontFamily: "sans", align: "center", color: "#334155", bgColor: "#f1f5f9", radius: 1, visible: true },
          { id: "el-barcode", type: "barcode", label: "SKU Barcode", value: "{code}", format: "CODE128", x: 2.5, y: 32, w: 35, h: 15, barWidth: 1.4, displayValue: true, fontSize: 10, fgColor: "#000000", bgColor: "#ffffff", margin: 2, visible: true },
          { id: "el-price", type: "text", label: "Retail Price", text: "{currency}{price}", x: 5, y: 49, w: 30, h: 8, fontSize: 14, fontWeight: "700", fontFamily: "oswald", align: "center", color: "#0f172a", bgColor: "transparent", radius: 0, visible: true }
        ]
      },
      {
        id: "sneaker-shoebox",
        name: "Sneaker / Footwear Box Spec Label",
        category: "Fashion",
        accent: "#0f172a",
        desc: "Iconic 80×50mm footwear carton label with giant Oswald Size callout, colorway & wide barcode.",
        tag: "80×50mm",
        printMode: "thermal",
        widthMm: 80,
        heightMm: 50,
        bgColor: "#ffffff",
        borderEnabled: true,
        borderWidthMm: 0.5,
        borderColor: "#0f172a",
        borderRadiusMm: 0.8,
        data: {
          code: "SHOE-44-88210",
          barcodeFormat: "CODE128",
          title: "AIR RUNNER PRO V2",
          subtitle: "COLOR: TRIPLE BLACK / VOLT • MEN'S",
          price: "44",
          currency: "EU ",
          brand: "VELOCITY FOOTWEAR"
        },
        elements: [
          { id: "el-brand", type: "text", label: "Brand Header", text: "{brand}", x: 3, y: 2.5, w: 48, h: 5, fontSize: 8.5, fontWeight: "800", fontFamily: "montserrat", align: "left", color: "#475569", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-title", type: "text", label: "Shoe Model", text: "{title}", x: 3, y: 7.8, w: 49, h: 8, fontSize: 13.5, fontWeight: "700", fontFamily: "bebas-neue", align: "left", color: "#0f172a", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-sub", type: "text", label: "Colorway", text: "{subtitle}", x: 3, y: 16.2, w: 49, h: 5, fontSize: 7.2, fontWeight: "700", fontFamily: "roboto-condensed", align: "left", color: "#334155", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-sizebox", type: "text", label: "Size Callout", text: "{currency}{price}", x: 54, y: 2.5, w: 23, h: 19, fontSize: 19, fontWeight: "700", fontFamily: "oswald", align: "center", color: "#ffffff", bgColor: "#0f172a", radius: 1.2, visible: true },
          { id: "el-line", type: "line", label: "Divider", x: 3, y: 23.5, w: 74, h: 0.6, color: "#0f172a", visible: true },
          { id: "el-barcode", type: "barcode", label: "Box Barcode", value: "{code}", format: "CODE128", x: 4, y: 26, w: 72, h: 21.5, barWidth: 2, displayValue: true, fontSize: 13, fgColor: "#000000", bgColor: "#ffffff", margin: 3, visible: true }
        ]
      },
      {
        id: "boutique-minimal-ivory",
        name: "Minimalist Luxury Boutique Sticker",
        category: "Fashion",
        accent: "#78716c",
        desc: "Warm ivory 50×35mm designer boutique sticker with Playfair serif typography & double-frame look.",
        tag: "50×35mm",
        printMode: "thermal",
        widthMm: 50,
        heightMm: 35,
        bgColor: "#fdfbf7",
        borderEnabled: true,
        borderWidthMm: 0.35,
        borderColor: "#44403c",
        borderRadiusMm: 1,
        data: {
          code: "MAISON-0194",
          barcodeFormat: "CODE128",
          title: "Silk Scarf — Sand Dune",
          subtitle: "100% Mulberry Silk • Hand Rolled",
          price: "78.00",
          currency: "$",
          brand: "MAISON LUMIÈRE"
        },
        elements: [
          { id: "el-inner", type: "box", label: "Inner Fine Frame", x: 1.4, y: 1.4, w: 47.2, h: 32.2, color: "#a8a29e", bgColor: "transparent", borderWidth: 0.2, radius: 0.6, visible: true },
          { id: "el-brand", type: "text", label: "Maison Brand", text: "{brand}", x: 3, y: 2.6, w: 44, h: 4.5, fontSize: 8, fontWeight: "700", fontFamily: "cinzel", align: "center", color: "#1c1917", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-title", type: "text", label: "Item Name", text: "{title}", x: 3, y: 7.4, w: 44, h: 4.8, fontSize: 8.5, fontWeight: "700", fontFamily: "playfair", align: "center", color: "#292524", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-sub", type: "text", label: "Fabric & Price", text: "{subtitle}  •  {currency}{price}", x: 3, y: 12.2, w: 44, h: 3.6, fontSize: 6, fontWeight: "600", fontFamily: "lato", align: "center", color: "#57534e", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-barcode", type: "barcode", label: "Barcode", value: "{code}", format: "CODE128", x: 4, y: 16.8, w: 42, h: 15.2, barWidth: 1.45, displayValue: true, fontSize: 10, fgColor: "#000000", bgColor: "#ffffff", margin: 2, visible: true }
        ]
      },
      {
        id: "bakery-artisan",
        name: "Artisan Bakery & Cafe Label",
        category: "Food & Cafe",
        accent: "#92400e",
        desc: "Warm cream 60×40mm food packaging sticker with Pacifico script brand, Best Before line & crisp barcode.",
        tag: "60×40mm",
        printMode: "thermal",
        widthMm: 60,
        heightMm: 40,
        bgColor: "#fffbeb",
        borderEnabled: true,
        borderWidthMm: 0.4,
        borderColor: "#78350f",
        borderRadiusMm: 2,
        data: {
          code: "BAK-CHOC-402",
          barcodeFormat: "CODE128",
          title: "Belgian Dark Choco Croissant",
          subtitle: "Baked Fresh Today • Best Before: 48 hrs",
          price: "4.50",
          currency: "$",
          brand: "Golden Crust Bakery"
        },
        elements: [
          { id: "el-brand", type: "text", label: "Bakery Script", text: "{brand}", x: 3, y: 1.5, w: 40, h: 6.5, fontSize: 11, fontWeight: "400", fontFamily: "pacifico", align: "left", color: "#78350f", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-price", type: "text", label: "Price Pill", text: "{currency}{price}", x: 44, y: 2.2, w: 13.5, h: 6, fontSize: 10, fontWeight: "700", fontFamily: "oswald", align: "center", color: "#ffffff", bgColor: "#78350f", radius: 2, visible: true },
          { id: "el-line", type: "line", label: "Warm Divider", x: 3, y: 9, w: 54, h: 0.4, color: "#d97706", visible: true },
          { id: "el-title", type: "text", label: "Food Item", text: "{title}", x: 3, y: 10.2, w: 54, h: 5, fontSize: 9.2, fontWeight: "700", fontFamily: "poppins", align: "left", color: "#451a03", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-sub", type: "text", label: "Freshness Note", text: "{subtitle}", x: 3, y: 15.2, w: 54, h: 3.8, fontSize: 6.5, fontWeight: "600", fontFamily: "quicksand", align: "left", color: "#78350f", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-barcode", type: "barcode", label: "Barcode", value: "{code}", format: "CODE128", x: 4, y: 20, w: 52, h: 17.5, barWidth: 1.7, displayValue: true, fontSize: 11, fgColor: "#000000", bgColor: "#ffffff", margin: 3, visible: true }
        ]
      },
      {
        id: "organic-craft-pouch",
        name: "Organic Coffee / Tea Pouch Label",
        category: "Food & Cafe",
        accent: "#166534",
        desc: "70×45mm craft food & beverage sticker with forest-green header, origin details, QR + EAN-13.",
        tag: "70×45mm",
        printMode: "thermal",
        widthMm: 70,
        heightMm: 45,
        bgColor: "#ffffff",
        borderEnabled: true,
        borderWidthMm: 0.4,
        borderColor: "#166534",
        borderRadiusMm: 1.5,
        data: {
          code: "8901234567890",
          barcodeFormat: "EAN13",
          title: "Single Origin Matcha Green Tea",
          subtitle: "NET WT: 100g • Harvest: Spring 2026 • Uji, Japan",
          price: "19.90",
          currency: "$",
          brand: "VERDANT LEAF ORGANICS"
        },
        elements: [
          { id: "el-brand", type: "text", label: "Organic Header", text: "{brand}", x: 0, y: 0, w: 70, h: 7.5, fontSize: 8.5, fontWeight: "700", fontFamily: "montserrat", align: "center", color: "#ffffff", bgColor: "#166534", radius: 0, visible: true },
          { id: "el-title", type: "text", label: "Product Name", text: "{title}", x: 3, y: 9.2, w: 48, h: 6.5, fontSize: 10.5, fontWeight: "700", fontFamily: "lora", align: "left", color: "#14532d", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-price", type: "text", label: "Price", text: "{currency}{price}", x: 52, y: 9.2, w: 15, h: 6.5, fontSize: 11, fontWeight: "700", fontFamily: "oswald", align: "center", color: "#166534", bgColor: "#dcfce7", radius: 1.2, visible: true },
          { id: "el-sub", type: "text", label: "Origin & Weight", text: "{subtitle}", x: 3, y: 16.5, w: 64, h: 4.5, fontSize: 6.8, fontWeight: "600", fontFamily: "sans", align: "left", color: "#475569", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-qr", type: "qrcode", label: "Story QR", value: "{code}", x: 3, y: 23, w: 19, h: 19, fgColor: "#14532d", bgColor: "#ffffff", visible: true },
          { id: "el-barcode", type: "barcode", label: "EAN-13 Barcode", value: "{code}", format: "EAN13", x: 24, y: 23.2, w: 43, h: 19, barWidth: 1.6, displayValue: true, fontSize: 11, fgColor: "#000000", bgColor: "#ffffff", margin: 2, visible: true }
        ]
      },
      {
        id: "cosmetics-skincare",
        name: "Cosmetics & Skincare Compact Label",
        category: "Luxury & Jewelry",
        accent: "#be185d",
        desc: "Chic 50×30mm beauty product sticker with spaced Montserrat brand, rose accent, QR & EAN-8.",
        tag: "50×30mm",
        printMode: "thermal",
        widthMm: 50,
        heightMm: 30,
        bgColor: "#ffffff",
        borderEnabled: true,
        borderWidthMm: 0.3,
        borderColor: "#f472b6",
        borderRadiusMm: 2,
        data: {
          code: "96385074",
          barcodeFormat: "EAN8",
          title: "Vitamin C Glow Serum",
          subtitle: "30ml / 1.0 fl.oz • Paraben Free",
          price: "28.00",
          currency: "$",
          brand: "ROSE & BLOOM BEAUTY"
        },
        elements: [
          { id: "el-brand", type: "text", label: "Beauty Brand", text: "{brand}", x: 2, y: 1.5, w: 46, h: 3.8, fontSize: 6.5, fontWeight: "700", fontFamily: "montserrat", align: "center", color: "#be185d", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-title", type: "text", label: "Product", text: "{title}", x: 2, y: 5.5, w: 34, h: 4.5, fontSize: 8.5, fontWeight: "700", fontFamily: "playfair", align: "left", color: "#0f172a", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-price", type: "text", label: "Price", text: "{currency}{price}", x: 36.5, y: 5.5, w: 11.5, h: 4.5, fontSize: 8.5, fontWeight: "700", fontFamily: "sans", align: "right", color: "#be185d", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-sub", type: "text", label: "Volume", text: "{subtitle}", x: 2, y: 10.1, w: 46, h: 3, fontSize: 5.8, fontWeight: "500", fontFamily: "quicksand", align: "left", color: "#64748b", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-qr", type: "qrcode", label: "Ingredients QR", value: "{code}", x: 2, y: 14, w: 13.5, h: 13.5, fgColor: "#0f172a", bgColor: "#ffffff", visible: true },
          { id: "el-barcode", type: "barcode", label: "EAN-8 Barcode", value: "{code}", format: "EAN8", x: 17, y: 14, w: 31, h: 14, barWidth: 1.4, displayValue: true, fontSize: 10, fgColor: "#000000", bgColor: "#ffffff", margin: 2, visible: true }
        ]
      },
      {
        id: "perfume-luxury-gold",
        name: "Perfume / Attar Luxury Gold Tag",
        category: "Luxury & Jewelry",
        accent: "#b45309",
        desc: "Premium 45×35mm charcoal & gold-accented fragrance sticker with Cinzel serif & crisp barcode.",
        tag: "45×35mm",
        printMode: "thermal",
        widthMm: 45,
        heightMm: 35,
        bgColor: "#ffffff",
        borderEnabled: true,
        borderWidthMm: 0.45,
        borderColor: "#18181b",
        borderRadiusMm: 1,
        data: {
          code: "OUD-ROYAL-100",
          barcodeFormat: "CODE128",
          title: "Royal Oud Intense",
          subtitle: "Eau De Parfum • 100ml",
          price: "95.00",
          currency: "$",
          brand: "AL-NOOR PARFUMS"
        },
        elements: [
          { id: "el-brand", type: "text", label: "Luxury Header", text: "{brand}", x: 0, y: 0, w: 45, h: 6.5, fontSize: 8, fontWeight: "700", fontFamily: "cinzel", align: "center", color: "#fcd34d", bgColor: "#18181b", radius: 0, visible: true },
          { id: "el-goldline", type: "line", label: "Gold Accent", x: 0, y: 6.5, w: 45, h: 0.7, color: "#b45309", visible: true },
          { id: "el-title", type: "text", label: "Fragrance Name", text: "{title}", x: 2, y: 8.2, w: 41, h: 5, fontSize: 9.5, fontWeight: "700", fontFamily: "cormorant", align: "center", color: "#18181b", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-sub", type: "text", label: "Notes & Price", text: "{subtitle}  |  {currency}{price}", x: 2, y: 13.2, w: 41, h: 3.6, fontSize: 6.2, fontWeight: "600", fontFamily: "montserrat", align: "center", color: "#52525b", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-barcode", type: "barcode", label: "Barcode", value: "{code}", format: "CODE128", x: 2.5, y: 17.8, w: 40, h: 15.2, barWidth: 1.4, displayValue: true, fontSize: 10, fgColor: "#000000", bgColor: "#ffffff", margin: 2, visible: true }
        ]
      },
      {
        id: "jewelry-mini",
        name: "Jewelry / Micro Sticker",
        category: "Luxury & Jewelry",
        accent: "#a16207",
        desc: "Ultra-compact 30×20mm label for rings, sunglasses, gold ornaments, and small accessories.",
        tag: "30×20mm",
        printMode: "thermal",
        widthMm: 30,
        heightMm: 20,
        bgColor: "#ffffff",
        borderEnabled: false,
        borderWidthMm: 0.2,
        borderColor: "#0f172a",
        borderRadiusMm: 0.8,
        data: {
          code: "JW-22K-418",
          barcodeFormat: "CODE128",
          title: "22K Gold Ring 4.2g",
          subtitle: "HUID: 8A4F2C",
          price: "42,500",
          currency: "৳",
          brand: "ROYAL JEWELS"
        },
        elements: [
          { id: "el-title", type: "text", label: "Item", text: "{title}", x: 1, y: 1, w: 28, h: 3.6, fontSize: 6.2, fontWeight: "800", fontFamily: "sans", align: "center", color: "#0f172a", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-price", type: "text", label: "Price", text: "{currency}{price}", x: 1, y: 4.5, w: 28, h: 4, fontSize: 7.5, fontWeight: "800", fontFamily: "oswald", align: "center", color: "#0f172a", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-barcode", type: "barcode", label: "Micro Barcode", value: "{code}", format: "CODE128", x: 1, y: 8.8, w: 28, h: 10.2, barWidth: 1.15, displayValue: true, fontSize: 8.5, fgColor: "#000000", bgColor: "#ffffff", margin: 1, visible: true }
        ]
      },
      {
        id: "pharmacy-mini",
        name: "Pharmacy / Medicine Label",
        category: "Pharmacy & Lab",
        accent: "#0284c7",
        desc: "Compact 38×25mm sticker designed for medicine strips, vials, and small pharmacy boxes.",
        tag: "38×25mm",
        printMode: "thermal",
        widthMm: 38,
        heightMm: 25,
        bgColor: "#ffffff",
        borderEnabled: false,
        borderWidthMm: 0.25,
        borderColor: "#0f172a",
        borderRadiusMm: 1,
        data: {
          code: "MED-88412",
          barcodeFormat: "CODE128",
          title: "Paracetamol 500mg",
          subtitle: "Batch: B2611 • Exp: 08/28",
          price: "120",
          currency: "৳",
          brand: "CARE PLUS PHARMACY"
        },
        elements: [
          { id: "el-brand", type: "text", label: "Pharmacy", text: "{brand}", x: 1.5, y: 1, w: 23, h: 3.2, fontSize: 5.5, fontWeight: "700", fontFamily: "sans", align: "left", color: "#0284c7", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-price", type: "text", label: "Price", text: "{currency}{price}", x: 25, y: 1, w: 11.5, h: 4.5, fontSize: 8, fontWeight: "800", fontFamily: "oswald", align: "right", color: "#0f172a", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-title", type: "text", label: "Medicine Name", text: "{title}", x: 1.5, y: 4.3, w: 35, h: 4, fontSize: 7.5, fontWeight: "800", fontFamily: "sans", align: "left", color: "#0f172a", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-sub", type: "text", label: "Batch & Exp", text: "{subtitle}", x: 1.5, y: 8.3, w: 35, h: 3.2, fontSize: 5.8, fontWeight: "600", fontFamily: "sans", align: "left", color: "#334155", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-barcode", type: "barcode", label: "Barcode", value: "{code}", format: "CODE128", x: 1.5, y: 11.8, w: 35, h: 12, barWidth: 1.4, displayValue: true, fontSize: 10, fgColor: "#000000", bgColor: "#ffffff", margin: 1, visible: true }
        ]
      },
      {
        id: "lab-specimen-vial",
        name: "Diagnostic Lab / Specimen Label",
        category: "Pharmacy & Lab",
        accent: "#0f766e",
        desc: "50×25mm clinical blood-tube & lab specimen label using IBM Plex Mono & Codabar/Code 128.",
        tag: "50×25mm",
        printMode: "thermal",
        widthMm: 50,
        heightMm: 25,
        bgColor: "#ffffff",
        borderEnabled: true,
        borderWidthMm: 0.3,
        borderColor: "#0f766e",
        borderRadiusMm: 0.8,
        data: {
          code: "A401568B",
          barcodeFormat: "codabar",
          title: "PT: RAHMAN, M. (34/M)",
          subtitle: "TEST: CBC / HbA1c • 26-NOV 09:40",
          price: "STAT",
          currency: "",
          brand: "METRO DIAGNOSTICS LAB"
        },
        elements: [
          { id: "el-brand", type: "text", label: "Lab Name", text: "{brand}", x: 1.8, y: 1.2, w: 35, h: 3.2, fontSize: 5.8, fontWeight: "700", fontFamily: "ibm-plex-mono", align: "left", color: "#0f766e", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-stat", type: "text", label: "Priority", text: "{price}", x: 38, y: 1, w: 10.2, h: 3.8, fontSize: 6.5, fontWeight: "800", fontFamily: "sans", align: "center", color: "#ffffff", bgColor: "#dc2626", radius: 0.6, visible: true },
          { id: "el-title", type: "text", label: "Patient Info", text: "{title}", x: 1.8, y: 4.7, w: 46.4, h: 3.6, fontSize: 7.2, fontWeight: "700", fontFamily: "ibm-plex-mono", align: "left", color: "#0f172a", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-sub", type: "text", label: "Test & Time", text: "{subtitle}", x: 1.8, y: 8.2, w: 46.4, h: 3, fontSize: 5.6, fontWeight: "600", fontFamily: "sans", align: "left", color: "#334155", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-barcode", type: "barcode", label: "Specimen Barcode", value: "{code}", format: "codabar", x: 2, y: 11.6, w: 46, h: 12.2, barWidth: 1.5, displayValue: true, fontSize: 10, textFont: "ibm-plex-mono", fgColor: "#000000", bgColor: "#ffffff", margin: 2, visible: true }
        ]
      },
      {
        id: "electronics-imei-spec",
        name: "Electronics / Mobile IMEI Spec Tag",
        category: "Electronics & Tech",
        accent: "#334155",
        desc: "60×35mm tech box sticker with JetBrains Mono specs, QC badge, QR code & Serial barcode.",
        tag: "60×35mm",
        printMode: "thermal",
        widthMm: 60,
        heightMm: 35,
        bgColor: "#ffffff",
        borderEnabled: true,
        borderWidthMm: 0.4,
        borderColor: "#0f172a",
        borderRadiusMm: 1,
        data: {
          code: "SN-90481277341",
          barcodeFormat: "CODE128",
          title: "PROBOOK X14 ULTRABOOK",
          subtitle: "16GB RAM / 512GB NVMe • SPACE GRAY",
          price: "QC PASS",
          currency: "",
          brand: "TECHCORE SYSTEMS"
        },
        elements: [
          { id: "el-brand", type: "text", label: "Manufacturer", text: "{brand}", x: 2, y: 1.8, w: 40, h: 4, fontSize: 7, fontWeight: "800", fontFamily: "space-mono", align: "left", color: "#0f172a", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-qc", type: "text", label: "QC Badge", text: "{price}", x: 44, y: 1.6, w: 14, h: 4.4, fontSize: 6.5, fontWeight: "800", fontFamily: "mono", align: "center", color: "#ffffff", bgColor: "#059669", radius: 0.8, visible: true },
          { id: "el-line", type: "line", label: "Top Line", x: 2, y: 6.6, w: 56, h: 0.4, color: "#0f172a", visible: true },
          { id: "el-title", type: "text", label: "Model", text: "{title}", x: 2, y: 7.6, w: 41, h: 4.8, fontSize: 8.5, fontWeight: "800", fontFamily: "roboto-condensed", align: "left", color: "#0f172a", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-sub", type: "text", label: "Specs", text: "{subtitle}", x: 2, y: 12.4, w: 41, h: 3.6, fontSize: 6, fontWeight: "600", fontFamily: "mono", align: "left", color: "#475569", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-qr", type: "qrcode", label: "Serial QR", value: "{code}", x: 44.5, y: 7.8, w: 13.5, h: 13.5, fgColor: "#000000", bgColor: "#ffffff", visible: true },
          { id: "el-barcode", type: "barcode", label: "Serial Barcode", value: "{code}", format: "CODE128", x: 2, y: 17.5, w: 41, h: 15.5, barWidth: 1.4, displayValue: true, fontSize: 10, textFont: "mono", fgColor: "#000000", bgColor: "#ffffff", margin: 1, visible: true }
        ]
      },
      {
        id: "asset-qr-combo",
        name: "IT Asset & Inventory QR + Barcode",
        category: "Electronics & Tech",
        accent: "#0f172a",
        desc: "60×35mm dual-scan asset sticker featuring both QR code and Code 128 barcode.",
        tag: "60×35mm",
        printMode: "thermal",
        widthMm: 60,
        heightMm: 35,
        bgColor: "#ffffff",
        borderEnabled: true,
        borderWidthMm: 0.4,
        borderColor: "#0f172a",
        borderRadiusMm: 1.5,
        data: {
          code: "AST-IT-00492",
          barcodeFormat: "CODE128",
          title: "MacBook Pro 14\" M4",
          subtitle: "Dept: Engineering • SN: C02Z91",
          price: "PROPERTY OF CORP",
          currency: "",
          brand: "ASSET TAG"
        },
        elements: [
          { id: "el-brand", type: "text", label: "Header Band", text: "{brand} • {price}", x: 1.5, y: 1.5, w: 57, h: 5.5, fontSize: 7.5, fontWeight: "800", fontFamily: "sans", align: "center", color: "#ffffff", bgColor: "#0f172a", radius: 0.8, visible: true },
          { id: "el-qr", type: "qrcode", label: "Asset QR", value: "{code}", x: 2.5, y: 8.8, w: 22, h: 22, fgColor: "#000000", bgColor: "#ffffff", visible: true },
          { id: "el-title", type: "text", label: "Equipment Name", text: "{title}", x: 26, y: 8.5, w: 32, h: 5, fontSize: 8, fontWeight: "800", fontFamily: "sans", align: "left", color: "#0f172a", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-sub", type: "text", label: "Serial / Dept", text: "{subtitle}", x: 26, y: 13.5, w: 32, h: 4, fontSize: 6.2, fontWeight: "600", fontFamily: "sans", align: "left", color: "#334155", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-barcode", type: "barcode", label: "Asset Barcode", value: "{code}", format: "CODE128", x: 26, y: 18.2, w: 32, h: 14, barWidth: 1.3, displayValue: true, fontSize: 9.5, fgColor: "#000000", bgColor: "#ffffff", margin: 1, visible: true }
        ]
      },
      {
        id: "qr-smart-warranty",
        name: "Smart Square QR & Warranty Seal",
        category: "Electronics & Tech",
        accent: "#2563eb",
        desc: "50×50mm square authenticity & warranty sticker with Cobalt header, centered QR & serial barcode.",
        tag: "50×50mm",
        printMode: "thermal",
        widthMm: 50,
        heightMm: 50,
        bgColor: "#ffffff",
        borderEnabled: true,
        borderWidthMm: 0.45,
        borderColor: "#1d4ed8",
        borderRadiusMm: 2.5,
        data: {
          code: "WRN-2026-8841",
          barcodeFormat: "CODE128",
          title: "SCAN TO VERIFY WARRANTY",
          subtitle: "24 Months Official Coverage",
          price: "GENUINE",
          currency: "",
          brand: "OFFICIAL PRODUCT SEAL"
        },
        elements: [
          { id: "el-brand", type: "text", label: "Top Band", text: "{brand}", x: 0, y: 0, w: 50, h: 7.2, fontSize: 7.5, fontWeight: "800", fontFamily: "montserrat", align: "center", color: "#ffffff", bgColor: "#1d4ed8", radius: 0, visible: true },
          { id: "el-title", type: "text", label: "CTA", text: "{title}", x: 2, y: 8.2, w: 46, h: 4.2, fontSize: 7.2, fontWeight: "800", fontFamily: "poppins", align: "center", color: "#1e3a8a", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-qr", type: "qrcode", label: "Verify QR", value: "{code}", x: 14.5, y: 13, w: 21, h: 21, fgColor: "#0f172a", bgColor: "#ffffff", visible: true },
          { id: "el-sub", type: "text", label: "Warranty Note", text: "{subtitle}", x: 2, y: 34.4, w: 46, h: 3.2, fontSize: 5.8, fontWeight: "600", fontFamily: "sans", align: "center", color: "#475569", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-barcode", type: "barcode", label: "Serial Strip", value: "{code}", format: "CODE128", x: 3.5, y: 38.2, w: 43, h: 10.2, barWidth: 1.3, displayValue: true, fontSize: 9, textFont: "mono", fgColor: "#000000", bgColor: "#ffffff", margin: 1, visible: true }
        ]
      },
      {
        id: "shipping-4x6",
        name: "4×6\" Shipping & Courier Label",
        category: "Shipping & Warehouse",
        accent: "#000000",
        desc: "Standard 100×150mm e-commerce shipping label with Tracking Barcode, QR Code & Parcel Details.",
        tag: "100×150mm",
        printMode: "thermal",
        widthMm: 100,
        heightMm: 150,
        bgColor: "#ffffff",
        borderEnabled: true,
        borderWidthMm: 0.6,
        borderColor: "#000000",
        borderRadiusMm: 0,
        data: {
          code: "TRK-9948201746",
          barcodeFormat: "CODE128",
          title: "SHIP TO: John Doe — 420 Market St, Suite 8B, New York, NY 10013",
          subtitle: "FROM: QuickBarcode Fulfillment Center • Weight: 1.4 KG • COD: PAID",
          price: "PRIORITY",
          currency: "",
          brand: "EXPRESS PARCEL LOGISTICS"
        },
        elements: [
          { id: "el-brand", type: "text", label: "Carrier Header", text: "{brand}", x: 4, y: 4, w: 64, h: 11, fontSize: 13, fontWeight: "800", fontFamily: "oswald", align: "left", color: "#000000", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-price", type: "text", label: "Service Tier", text: "{price}", x: 70, y: 4, w: 26, h: 11, fontSize: 12, fontWeight: "800", fontFamily: "sans", align: "center", color: "#ffffff", bgColor: "#000000", radius: 1, visible: true },
          { id: "el-line1", type: "line", label: "Top Rule", x: 3, y: 17.5, w: 94, h: 0.8, color: "#000000", visible: true },
          { id: "el-sub", type: "text", label: "Sender / Weight", text: "{subtitle}", x: 4, y: 20, w: 92, h: 14, fontSize: 9, fontWeight: "600", fontFamily: "sans", align: "left", color: "#1e293b", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-line2", type: "line", label: "Mid Rule", x: 3, y: 36, w: 94, h: 0.6, color: "#000000", visible: true },
          { id: "el-title", type: "text", label: "Recipient Address", text: "{title}", x: 4, y: 39, w: 62, h: 36, fontSize: 12, fontWeight: "800", fontFamily: "sans", align: "left", color: "#000000", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-qr", type: "qrcode", label: "Routing QR", value: "{code}", x: 69, y: 40, w: 27, h: 27, fgColor: "#000000", bgColor: "#ffffff", visible: true },
          { id: "el-line3", type: "line", label: "Bottom Rule", x: 3, y: 80, w: 94, h: 0.8, color: "#000000", visible: true },
          { id: "el-barcode", type: "barcode", label: "Tracking Barcode", value: "{code}", format: "CODE128", x: 5, y: 88, w: 90, h: 48, barWidth: 2.2, displayValue: true, fontSize: 16, fgColor: "#000000", bgColor: "#ffffff", margin: 4, visible: true }
        ]
      },
      {
        id: "warehouse-carton-itf14",
        name: "Warehouse Master Carton (ITF-14)",
        category: "Shipping & Warehouse",
        accent: "#d97706",
        desc: "100×70mm industrial box label with bold QTY callout, batch line & corrugated-ready ITF-14 barcode.",
        tag: "100×70mm",
        printMode: "thermal",
        widthMm: 100,
        heightMm: 70,
        bgColor: "#ffffff",
        borderEnabled: true,
        borderWidthMm: 0.65,
        borderColor: "#000000",
        borderRadiusMm: 0,
        data: {
          code: "10012345678902",
          barcodeFormat: "ITF14",
          title: "HEAVY DUTY LED FLOODLIGHT 50W",
          subtitle: "LOT: #2026-W48  •  GROSS WT: 14.5 KG",
          price: "24 PCS",
          currency: "QTY: ",
          brand: "MASTER CARTON — WAREHOUSE B"
        },
        elements: [
          { id: "el-brand", type: "text", label: "Warehouse Band", text: "{brand}", x: 0, y: 0, w: 100, h: 10, fontSize: 12, fontWeight: "700", fontFamily: "bebas-neue", align: "center", color: "#ffffff", bgColor: "#000000", radius: 0, visible: true },
          { id: "el-title", type: "text", label: "Item Description", text: "{title}", x: 4, y: 12.5, w: 64, h: 11, fontSize: 12.5, fontWeight: "700", fontFamily: "oswald", align: "left", color: "#000000", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-qty", type: "text", label: "Carton QTY", text: "{currency}{price}", x: 70, y: 12.5, w: 26, h: 12, fontSize: 12, fontWeight: "800", fontFamily: "oswald", align: "center", color: "#000000", bgColor: "#fef3c7", radius: 1, visible: true },
          { id: "el-sub", type: "text", label: "Lot & Weight", text: "{subtitle}", x: 4, y: 25.5, w: 92, h: 6, fontSize: 8.5, fontWeight: "700", fontFamily: "mono", align: "left", color: "#334155", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-line", type: "line", label: "Divider", x: 3, y: 33, w: 94, h: 0.6, color: "#000000", visible: true },
          { id: "el-barcode", type: "barcode", label: "ITF-14 Barcode", value: "{code}", format: "ITF14", x: 6, y: 36, w: 88, h: 30, barWidth: 2.3, displayValue: true, fontSize: 15, textFont: "mono", fgColor: "#000000", bgColor: "#ffffff", margin: 4, visible: true }
        ]
      },
      {
        id: "ecommerce-fnsku",
        name: "E-Commerce FNSKU / FBA Sticker",
        category: "Shipping & Warehouse",
        accent: "#475569",
        desc: "Clean 52×29mm Amazon FBA / Daraz / Shopify fulfillment sticker with condition & crisp Code 128.",
        tag: "52×29mm",
        printMode: "thermal",
        widthMm: 52,
        heightMm: 29,
        bgColor: "#ffffff",
        borderEnabled: false,
        borderWidthMm: 0.25,
        borderColor: "#cbd5e1",
        borderRadiusMm: 0.8,
        data: {
          code: "X0039K82LP",
          barcodeFormat: "CODE128",
          title: "USB-C Fast Charging Cable 2M Braided (Black)",
          subtitle: "Condition: NEW",
          price: "",
          currency: "",
          brand: "FBA FULFILLMENT"
        },
        elements: [
          { id: "el-barcode", type: "barcode", label: "FNSKU Barcode", value: "{code}", format: "CODE128", x: 2.5, y: 1.8, w: 47, h: 16.5, barWidth: 1.7, displayValue: true, fontSize: 11.5, textFont: "mono", fgColor: "#000000", bgColor: "#ffffff", margin: 2, visible: true },
          { id: "el-title", type: "text", label: "Product Title", text: "{title}", x: 2.5, y: 18.8, w: 47, h: 5.5, fontSize: 6.8, fontWeight: "700", fontFamily: "arial", align: "left", color: "#0f172a", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-sub", type: "text", label: "Condition", text: "{subtitle}", x: 2.5, y: 24.4, w: 47, h: 3.4, fontSize: 6.5, fontWeight: "800", fontFamily: "arial", align: "left", color: "#0f172a", bgColor: "transparent", radius: 0, visible: true }
        ]
      },
      {
        id: "a4-sheet-retail",
        name: "A4 Sheet Sticker Grid (24/page)",
        category: "Retail",
        accent: "#2563eb",
        desc: "Pre-calibrated 70×37mm A4 3×8 label sheet ready for home/office laser & inkjet printers.",
        tag: "A4 3×8",
        printMode: "sheet",
        sheetPresetId: "a4-3x8",
        widthMm: 70,
        heightMm: 37,
        bgColor: "#ffffff",
        borderEnabled: false,
        borderWidthMm: 0.25,
        borderColor: "#0f172a",
        borderRadiusMm: 1,
        data: {
          code: "ITEM-10025",
          barcodeFormat: "CODE128",
          title: "Wireless Mechanical Keyboard",
          subtitle: "Model: K8 Pro • RGB Backlit",
          price: "89.00",
          currency: "$",
          brand: "TECH HUB STORE"
        },
        elements: [
          { id: "el-brand", type: "text", label: "Store", text: "{brand}", x: 3, y: 2, w: 42, h: 4, fontSize: 7.5, fontWeight: "700", fontFamily: "montserrat", align: "left", color: "#475569", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-price", type: "text", label: "Price", text: "{currency}{price}", x: 47, y: 2, w: 20, h: 7.2, fontSize: 12, fontWeight: "800", fontFamily: "oswald", align: "center", color: "#ffffff", bgColor: "#0f172a", radius: 1.5, visible: true },
          { id: "el-title", type: "text", label: "Product Title", text: "{title}", x: 3, y: 6.2, w: 43, h: 5.5, fontSize: 9.5, fontWeight: "800", fontFamily: "poppins", align: "left", color: "#0f172a", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-sub", type: "text", label: "Details", text: "{subtitle}", x: 3, y: 12, w: 64, h: 4, fontSize: 7.2, fontWeight: "500", fontFamily: "sans", align: "left", color: "#334155", bgColor: "transparent", radius: 0, visible: true },
          { id: "el-barcode", type: "barcode", label: "Barcode", value: "{code}", format: "CODE128", x: 3, y: 17, w: 64, h: 18, barWidth: 1.8, displayValue: true, fontSize: 12, fgColor: "#000000", bgColor: "#ffffff", margin: 3, visible: true }
        ]
      }
    ];
  }

  return {
    FONT_CATALOG,
    getFontSpec,
    ensureFontLoaded,
    ensureDesignFontsLoaded,
    BARCODE_FORMATS,
    THERMAL_PRESETS,
    SHEET_PRESETS,
    createStarterTemplates
  };
})();
