import type { Config } from "tailwindcss";

export const palette = {
  cream: "#ffffff",
  paper: "#ffffff",
  ink: "#38200b",
  wine: "#ff6200",
  "wine-dark": "#b94700",
  gold: "#ff6200",
  sage: "#38200b",
} as const;

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: palette,
      fontFamily: {
        sans: ["Arial", "Helvetica", "sans-serif"],
        display: ["Georgia", "Times New Roman", "serif"],
      },
      boxShadow: {
        soft: "0 18px 60px rgba(56, 32, 11, 0.12)",
      },
    },
  },
  plugins: [],
};

export default config;
