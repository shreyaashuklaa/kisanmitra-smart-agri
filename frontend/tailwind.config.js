/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        cream: "var(--bg-cream)",
        surface: "var(--bg-surface)",
        oat: "var(--bg-oat)",
        leaf: {
          DEFAULT: "var(--color-leaf)",
          dark: "var(--color-leaf-dark)",
          light: "var(--color-leaf-light)",
        },
        turmeric: {
          DEFAULT: "var(--color-turmeric)",
          dark: "var(--color-turmeric-dark)",
          light: "var(--color-turmeric-light)",
        },
        soil: {
          DEFAULT: "var(--text-soil)",
          muted: "var(--text-soil-muted)",
          border: "var(--border-soil)",
        },
      },
      fontFamily: {
        serif: ["'Baloo 2'", "'Noto Sans Devanagari'", "'Noto Sans Tamil'", "'Noto Sans Telugu'", "sans-serif"],
        sans: [
          "'Plus Jakarta Sans'",
          "'Noto Sans Devanagari'",
          "'Noto Sans Tamil'",
          "'Noto Sans Telugu'",
          "system-ui",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};
