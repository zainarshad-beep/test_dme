/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        secondary: "#091E42",
        primary: "#0f0d1d",
        "blue-secondary": "#091E42",
        "blue-primary": "#0f0d1d",
      },
    },
  },
  plugins: [],
};
