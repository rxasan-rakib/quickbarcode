/**
 * QuickBarcode — Real Traffic & Analytics Configuration
 *
 * MODE 1 (DEFAULT):
 *   "local" — Records real events from your browser in localStorage.
 *
 * MODE 2 (OPTIONAL FREE WORLDWIDE TRAFFIC ON NETLIFY):
 *   "supabase" — Paste your free Supabase Project URL & Anon Key below to collect
 *   real-time worldwide visitor traffic in your private admin dashboard.
 *
 * OPTIONAL: Add your Google Analytics 4 Measurement ID (e.g. "G-XXXXXXXXXX") below.
 */
window.QB_ANALYTICS_CONFIG = {
  PROVIDER: "local", // "local" | "supabase"
  SUPABASE_URL: "",
  SUPABASE_ANON_KEY: "",
  GA4_MEASUREMENT_ID: "",
  ADMIN_PASSCODE_SHA256: "5e6b98b18126c7b49ae3b87fa668be683271d47f5fac957c39ad28926a5e2935"
};
