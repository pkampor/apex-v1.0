import type { Config } from "tailwindcss";

/**
 * Tailwind is a thin convenience layer over the design tokens in
 * styles/tokens.css. Colours/spacing resolve to CSS variables so the
 * white-label BrandConfig stays the single source of truth — never add a
 * literal hex here.
 */
const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        void: "var(--bg-void)",
        base: "var(--bg-base)",
        surface: "var(--bg-surface)",
        "surface-2": "var(--bg-surface-2)",
        "surface-3": "var(--bg-surface-3)",
        overlay: "var(--bg-overlay)",
        accent: {
          DEFAULT: "var(--accent)",
          bright: "var(--accent-bright)",
          dim: "var(--accent-dim)",
          ink: "var(--accent-ink)",
          soft: "var(--accent-soft)",
        },
        pos: "var(--pos)",
        neg: "var(--neg)",
        warn: "var(--warn)",
        info: "var(--info)",
        text: {
          DEFAULT: "var(--text)",
          dim: "var(--text-dim)",
          muted: "var(--text-muted)",
          faint: "var(--text-faint)",
        },
      },
      borderColor: {
        DEFAULT: "var(--line)",
        strong: "var(--line-strong)",
        accent: "var(--line-accent)",
      },
      fontFamily: {
        display: "var(--font-display)",
        sans: "var(--font-sans)",
        mono: "var(--font-mono)",
      },
      borderRadius: {
        xs: "var(--r-xs)",
        sm: "var(--r-sm)",
        md: "var(--r-md)",
        lg: "var(--r-lg)",
        xl: "var(--r-xl)",
        pill: "var(--r-pill)",
      },
      boxShadow: {
        sm: "var(--shadow-sm)",
        md: "var(--shadow-md)",
        lg: "var(--shadow-lg)",
        sheet: "var(--shadow-sheet)",
        "glow-accent": "var(--glow-accent)",
      },
      maxWidth: {
        container: "var(--container)",
      },
      transitionTimingFunction: {
        out: "var(--ease-out)",
        "in-out": "var(--ease-in-out)",
      },
      keyframes: {
        "pulse-dot": {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: "0.45", transform: "scale(0.82)" },
        },
        "fade-up": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
        "stream-l": {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-1000px)" },
        },
        "stream-r": {
          from: { transform: "translateX(-1000px)" },
          to: { transform: "translateX(0)" },
        },
        flow: {
          from: { "background-position": "-38% 0" },
          to: { "background-position": "138% 0" },
        },
      },
      animation: {
        "pulse-dot": "pulse-dot 2s var(--ease-in-out) infinite",
        "fade-up": "fade-up var(--dur) var(--ease-out) both",
        marquee: "marquee 40s linear infinite",
        "stream-l": "stream-l 38s linear infinite",
        "stream-r": "stream-r 30s linear infinite",
        flow: "flow 3.5s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
