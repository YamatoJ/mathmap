import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ivory: "#FAF9F5",
        ink: "#1C1917",
        coral: "#E07A5F",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Nunito", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
      },
      boxShadow: {
        card: "0 18px 50px -28px rgba(28, 25, 23, 0.35)",
      },
    },
  },
  plugins: [],
};

export default config;
