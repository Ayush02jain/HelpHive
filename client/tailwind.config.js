/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        hive: {
          bg: "#ffe3ec",
          surface: "#ffffff",
          text: "#14291f",
          muted: "#5d6b64",
          primary: "#c2336b",
          "primary-hover": "#a32657",
          accent: "#f2b632",
          tag: "#fff3c4",
          border: "#f3b6cb",
          "input-border": "#c9b3bb",
          danger: "#b23c22",
        },
      },
      fontFamily: {
        sans: ["Fredoka", "system-ui", "-apple-system", "sans-serif"],
      },
    },
  },
  plugins: [],
};
