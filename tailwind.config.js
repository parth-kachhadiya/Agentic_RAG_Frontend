/** @type {import('tailwindcss').Config} */
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Theme-aware colors: values live in src/index.css (:root and .dark)
        ink: v("ink"),
        muted: v("muted"),
        surface: v("surface"),
        canvas: v("canvas"),
        brand: {
          DEFAULT: v("brand"),
          hover: v("brand-hover"),
          soft: v("brand-soft"),
        },
        gray: {
          50: v("gray-50"),
          100: v("gray-100"),
          200: v("gray-200"),
          300: v("gray-300"),
          400: v("gray-400"),
          500: v("gray-500"),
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
      transitionTimingFunction: {
        spring: "cubic-bezier(0.34, 1.56, 0.64, 1)",
        smooth: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "msg-in-right": {
          from: { opacity: "0", transform: "translate(10px, 6px) scale(0.97)" },
          to: { opacity: "1", transform: "translate(0, 0) scale(1)" },
        },
        "msg-in-left": {
          from: { opacity: "0", transform: "translate(-8px, 6px) scale(0.98)" },
          to: { opacity: "1", transform: "translate(0, 0) scale(1)" },
        },
        pop: {
          "0%": { transform: "scale(1)" },
          "35%": { transform: "scale(1.35) rotate(-12deg)" },
          "65%": { transform: "scale(0.92) rotate(4deg)" },
          "100%": { transform: "scale(1) rotate(0)" },
        },
        nod: {
          "0%, 100%": { transform: "translateY(0)" },
          "40%": { transform: "translateY(3px) rotate(6deg)" },
          "70%": { transform: "translateY(-1px)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-5px)" },
        },
        shake: {
          "0%, 100%": { transform: "translateX(0)" },
          "20%, 60%": { transform: "translateX(-5px)" },
          "40%, 80%": { transform: "translateX(5px)" },
        },
        "send-fly": {
          "0%": { transform: "translate(0, 0)", opacity: "1" },
          "45%": { transform: "translate(18px, -6px)", opacity: "0" },
          "46%": { transform: "translate(-14px, 4px)", opacity: "0" },
          "100%": { transform: "translate(0, 0)", opacity: "1" },
        },
        "typing-dot": {
          "0%, 60%, 100%": { transform: "translateY(0)", opacity: "0.35" },
          "30%": { transform: "translateY(-4px)", opacity: "1" },
        },
        shimmer: {
          from: { backgroundPosition: "200% 0" },
          to: { backgroundPosition: "-200% 0" },
        },
        twinkle: {
          "0%, 100%": { transform: "scale(1) rotate(0)" },
          "50%": { transform: "scale(1.15) rotate(15deg)" },
        },
        "soft-blink": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.15" },
        },
        "check-in": {
          from: { opacity: "0", transform: "scale(0.5)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.4s cubic-bezier(0.22, 1, 0.36, 1) both",
        "msg-in-right": "msg-in-right 0.35s cubic-bezier(0.22, 1, 0.36, 1) both",
        "msg-in-left": "msg-in-left 0.4s cubic-bezier(0.22, 1, 0.36, 1) both",
        pop: "pop 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)",
        nod: "nod 0.5s ease-out",
        float: "float 4s ease-in-out infinite",
        shake: "shake 0.4s ease-in-out",
        "send-fly": "send-fly 0.5s cubic-bezier(0.22, 1, 0.36, 1)",
        "typing-dot": "typing-dot 1.2s ease-in-out infinite",
        shimmer: "shimmer 2.2s linear infinite",
        twinkle: "twinkle 0.6s ease-in-out",
        "soft-blink": "soft-blink 1.1s ease-in-out infinite",
        "check-in": "check-in 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) both",
      },
    },
  },
  plugins: [],
};
