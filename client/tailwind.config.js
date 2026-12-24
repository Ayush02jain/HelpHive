/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        hive: {
          bg: "#F7F8F4",
          surface: "#FFFFFF",
          text: "#172923",
          muted: "#52665D",
          primary: "#176A4B",
          "primary-hover": "#115039",
          accent: "#F1B94F",
          border: "#DCE4DE",
          danger: "#B42318",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
      },
    },
  },
  plugins: [],
};
