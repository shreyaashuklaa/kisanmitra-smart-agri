/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        cream: "#FAF7F2",
        oat: "#F3EDE2",
        leaf: {
          DEFAULT: "#2F5D3A",
          dark: "#22452B",
          light: "#E6EFE8",
        },
        turmeric: {
          DEFAULT: "#D98A16",
          dark: "#B46F0C",
          light: "#FDF3E3",
        },
        soil: {
          DEFAULT: "#2C221E",
          muted: "#5C4D44",
          border: "#E4DCD0",
        },
      },
      fontFamily: {
        serif: ["Fraunces", "Georgia", "serif"],
        sans: ["Mukta", "Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
