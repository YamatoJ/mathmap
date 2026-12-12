import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ivory: "#FAF8F3",
        paper: "#FAF8F3",
        sand: "#F4EFE6",
        ink: "#26231F",
        terracotta: "#C46B4A",
        clay: "#A3523A",
        sage: "#6E8B74",
        honey: "#E0A14A",
        blush: "#E08B78",
        coral: "#E08B78",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Nunito", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
      },
      boxShadow: {
        card: "0 24px 50px -28px rgba(74, 52, 35, 0.28)",
        soft: "0 14px 34px -22px rgba(74, 52, 35, 0.3)",
      },
    },
  },
  plugins: [],
};

export default config;
