/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#14162B",
        muted: "#6B7280",
        surface: "#FFFFFF",
        canvas: "#F7F8FB",
        brand: {
          DEFAULT: "#5B4FE8",
          hover: "#4B3FDB",
          soft: "#EEEBFF",
        },
        domain: {
          billing: "#2F9E68",
          technical: "#3B6FE0",
          product: "#8B5FE8",
          faq: "#C9932E",
          complaint: "#E0573B",
        },
      },
      fontFamily: {
        display: ["Space Grotesk", "sans-serif"],
        body: ["Inter", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
    },
  },
  plugins: [],
};
