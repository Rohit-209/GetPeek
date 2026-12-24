import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#14110d",
          deep: "#0c0a07",
          warm: "#1c1814"
        },
        cream: {
          DEFAULT: "#fdfbf7",
          dim: "#f0ebe1"
        },
        amber: {
          50: "#fef3d6",
          100: "#fde2a8",
          200: "#fbcf75",
          300: "#fbbf4a",
          400: "#f5a524",
          500: "#ef7a14",
          600: "#c2710c",
          700: "#9a5408",
          800: "#6b3a04",
          900: "#3f2200"
        }
      },
      fontFamily: {
        display: ["var(--font-display)", "ui-serif", "Georgia", "serif"],
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"]
      },
      letterSpacing: {
        tightest: "-0.04em",
        tighter: "-0.025em"
      },
      animation: {
        "spin-slow": "spin 60s linear infinite",
        "spin-slower": "spin 120s linear infinite",
        "spin-reverse": "spin-reverse 90s linear infinite",
        pulse: "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite"
      },
      keyframes: {
        "spin-reverse": {
          from: { transform: "rotate(360deg)" },
          to: { transform: "rotate(0deg)" }
        }
      }
    }
  },
  plugins: []
};

export default config;
