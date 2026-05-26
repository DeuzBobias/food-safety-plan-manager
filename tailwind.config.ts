import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          50: "#eef7ff",
          100: "#d8ecff",
          500: "#2563eb",
          700: "#1d4ed8",
          800: "#173b83",
          900: "#10244d"
        },
        ink: "#0f172a"
      },
      boxShadow: {
        soft: "0 14px 35px rgba(15, 23, 42, 0.08)"
      }
    }
  },
  plugins: []
} satisfies Config;
