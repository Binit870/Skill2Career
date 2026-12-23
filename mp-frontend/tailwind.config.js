/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Inter'", "system-ui", "-apple-system", "sans-serif"],
        sans: ["'Inter'", "system-ui", "-apple-system", "sans-serif"],
      },
      colors: {
        // ── B1 · Classic Navy & Cream design system for Skill2Career ──
        navy: "#1E3A5F",        // primary brand — buttons, links, active states
        midnight: "#0F243D",    // deep navy — dark trust bands, footer, hover
        cream: "#F4EFE1",       // soft cream highlight tag/band
        "cream-ink": "#594820", // legible dark-gold text on cream tags
        tint: "#EAF0F7",        // soft navy-blue pill/badge background
        muted: "#536275",       // secondary body text

        // Canonical semantic tokens (existing classes automatically adopt B1)
        ink: "#132030",         // primary readable ink
        pine: "#1E3A5F",        // primary brand mapped to Classic Navy
        moss: "#162C49",        // deep hover/secondary navy
        gold: "#8C6D2E",        // muted classic bronze-gold accent on cream
        paper: "#FAF8F3",       // warm cream page canvas
        mist: "#E4E2DA",        // soft warm-neutral 1px border
      },
      boxShadow: {
        card: "0 1px 2px rgba(15,36,61,0.04), 0 4px 12px -4px rgba(15,36,61,0.06)",
        "card-hover": "0 4px 14px rgba(15,36,61,0.08)",
      },
      borderRadius: {
        xl2: "1rem",
      },
    },
  },
  plugins: [],
};
