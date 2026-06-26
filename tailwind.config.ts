import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#070A12",
        panel: "#0E1424",
        line: "#1E2A45",
        cyan: "#35E7F7",
        azure: "#4F7BFF",
        violet: "#A855F7"
      },
      boxShadow: {
        glow: "0 0 50px rgba(53, 231, 247, 0.18)"
      }
    }
  },
  plugins: []
};

export default config;
