/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#0F1117",
        surface: "#1A1D27",
        border: "#2A2D3A",
        primary: "#4F8EF7",
        success: "#22C55E",
        danger: "#EF4444",
        warning: "#F59E0B",
        text: {
          primary: "#F1F5F9",
          muted: "#64748B",
        }
      },
      fontFamily: {
        sans: ["'DM Sans'", "sans-serif"],
      },
      borderRadius: {
        'button': '6px',
        'card': '8px',
      }
    },
  },
  plugins: [],
}
