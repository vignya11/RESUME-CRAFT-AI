/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { 600: "#1e3a8a", 700: "#172c6b", 900: "#0b1b45" },
      },
    },
  },
  plugins: [],
};
