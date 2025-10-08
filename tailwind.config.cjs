/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        "brand-blue": "#3B82F6",
        "brand-ice": "#E6F0FF",
        "brand-deep": "#0B61D8",
      },
      fontFamily: {
        poppins: ["Poppins", "sans-serif"],
        dancing: ['"Dancing Script"', "cursive"],
      },
    },
  },
  plugins: [],
};
