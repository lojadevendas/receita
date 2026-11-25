import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cacau: { DEFAULT: "#2A1A12", 900: "#1E120C", 800: "#2A1A12", 700: "#3A2519" },
        canela: { DEFAULT: "#6B3E26", 400: "#9A6446" },
        acafrao: { DEFAULT: "#E8731C", 600: "#C95E10", 100: "#FCE3CF" },
        ouro: { DEFAULT: "#D4A24C", 300: "#E8C887", 600: "#A97B2C" },
        nata: { DEFAULT: "#FBF5E9", 200: "#F3E7CF" },
      },
      fontFamily: {
        display: ["Gloock", "Georgia", "serif"],
        sans: ["Figtree", "system-ui", "sans-serif"],
      },
      boxShadow: {
        livro: "0 30px 60px -20px rgba(42,26,18,.55), 0 12px 24px -12px rgba(42,26,18,.35)",
      },
    },
  },
  plugins: [],
};
export default config;
