/** @type {import('tailwindcss').Config} */
const tailwindConfig = {
  content: [
    "./src/app/**/*.{js,jsx}",
    "./src/components/**/*.{js,jsx}",
    "./src/lib/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#0F2D5C",
          dark: "#0A1F42",
          soft: "#E8EEF7",
        },
        ink: "#2B2F36",
        muted: "#5B6470",
        line: "#E3E6EA",
        surface: "#F4F5F7",
        // Light-blue field behind product imagery: white products
        // stay visible against it, unlike on a white card. Muted
        // placeholder text on it is 4.79:1 (WCAG AA for normal text).
        productImage: "#D6E8FA",
        status: {
          compatible: "#15803D",
          compatibleSoft: "#E7F4EB",
          incompatible: "#C81E1E",
          incompatibleSoft: "#FDECEC",
          conditional: "#B45309",
          conditionalSoft: "#FEF3C7",
          unknown: "#64748B",
          unknownSoft: "#F1F5F9",
        },
      },
      fontFamily: {
        sans: [
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};

export default tailwindConfig;
