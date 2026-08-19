/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#F3F1FF",
          100: "#E9E5FF",
          200: "#D3CBFF",
          400: "#8C7CF0",
          500: "#6C5CE7",
          600: "#5643DB",
          700: "#4531B8",
          900: "#241D5C",
        },
      },
      fontFamily: {
        sans: ["Pretendard", "Inter", "sans-serif"],
      },
    },
  },
  plugins: [],
};
