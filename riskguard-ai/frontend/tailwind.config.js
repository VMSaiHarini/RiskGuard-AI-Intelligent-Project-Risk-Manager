/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        base: "#0B0E13",
        surface: "#131822",
        surface2: "#1B222E",
        hairline: "#232B38",
        ink: "#E9EDF1",
        muted: "#8993A3",
        signal: "#4C8DFF",
        risklow: "#29C48A",
        riskmed: "#F5A623",
        riskhigh: "#FF5C5C",
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      boxShadow: {
        card: "0 1px 0 rgba(255,255,255,0.03) inset, 0 12px 24px -12px rgba(0,0,0,0.6)",
      },
      keyframes: {
        pulsering: {
          "0%": { transform: "scale(0.9)", opacity: "0.6" },
          "100%": { transform: "scale(1.6)", opacity: "0" },
        },
        dialsweep: {
          "0%": { strokeDashoffset: "var(--dial-circumference)" },
          "100%": { strokeDashoffset: "var(--dial-offset)" },
        },
      },
      animation: {
        pulsering: "pulsering 1.8s cubic-bezier(0.2,0.6,0.4,1) infinite",
        dialsweep: "dialsweep 1s cubic-bezier(0.16,1,0.3,1) forwards",
      },
    },
  },
  plugins: [],
};
