import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ortho: {
          // 60% Canvas / Background
          bg: {
            dark: "#0D1117",
            light: "#F8FAFC",
          },
          // 30% Surface / Cards / Borders
          surface: {
            dark: "#161B22",
            light: "#FFFFFF",
          },
          border: {
            dark: "#21262D",
            light: "#E2E8F0",
          },
          muted: {
            dark: "#8B949E",
            light: "#64748B",
          },
          // 10% Accents
          accent: {
            emerald: "#10B981", // Finance growth / primary action
            orange: "#F97316",  // Dial pointer / critical indicator
            cyan: "#06B6D4",    // Secondary highlight
          },
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;

