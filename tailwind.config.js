/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: {
            DEFAULT: "#2e4159",
            50: "#f1f4f7",
            500: "#2e4159",
            600: "#253548",
            700: "#1c2938",
          },
          gold: {
            DEFAULT: "#f2b94f",
            50: "#fef8eb",
            500: "#f2b94f",
            600: "#eba021",
          },
          darkGray: "#3d454c",
          lightGray: "#e9eff2",
        },
      },
      fontFamily: {
        heading: ["Work Sans", "sans-serif"],
        display: ["Anton", "sans-serif"],
        body: ["Work Sans", "sans-serif"],
      },
    },
  },
  plugins: [],
}
