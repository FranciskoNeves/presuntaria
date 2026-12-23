import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: "#ffffff",
        paper: "#ffffff",
        ink: "#38200b",
        wine: "#ff6200",
        gold: "#ff6200",
        sage: "#38200b",
      },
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
