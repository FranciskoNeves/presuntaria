import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: "#F7F3EC",
        paper: "#FFFDFC",
        ink: "#201D1A",
        wine: "#762B35",
        gold: "#B08D57",
        sage: "#66705B",
      },
      fontFamily: {
        sans: ["Arial", "Helvetica", "sans-serif"],
        display: ["Georgia", "Times New Roman", "serif"],
      },
      boxShadow: {
        soft: "0 18px 60px rgba(52, 38, 28, 0.10)",
      },
    },
  },
  plugins: [],
};

export default config;
