/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary:    "#081F5C",
        secondary:  "#334EAC",
        accent:     "#7096D1",
        light:      "#D0E3FF",
        background: "#E7F1FF",
        whiteSoft:  "#F8FCFF",
        navy:       "#050F2E",
        electric:   "#4F6FE8",
        glow:       "#A8C4FF",
      },
      fontFamily: {
        sans:    ["Outfit", "sans-serif"],
        display: ["Outfit", "sans-serif"],
        mono:    ["JetBrains Mono", "monospace"],
      },
      boxShadow: {
        "glow-sm":    "0 0 12px rgba(51,78,172,0.25)",
        "glow-md":    "0 0 24px rgba(51,78,172,0.35)",
        "glow-lg":    "0 0 48px rgba(51,78,172,0.45)",
        "card":       "0 4px 24px rgba(8,31,92,0.08)",
        "card-hover": "0 12px 40px rgba(8,31,92,0.15)",
        "inner-glow": "inset 0 0 20px rgba(112,150,209,0.1)",
      },
      animation: {
        "fade-up":    "fadeUp 0.4s ease both",
        "fade-in":    "fadeIn 0.3s ease both",
        "slide-in":   "slideIn 0.3s ease both",
        "pulse-slow": "pulse 3s ease-in-out infinite",
        "float":      "float 6s ease-in-out infinite",
        "shimmer":    "shimmer 1.5s infinite",
      },
      keyframes: {
        fadeUp:  { from: { opacity:0, transform:"translateY(16px)" }, to: { opacity:1, transform:"translateY(0)" } },
        fadeIn:  { from: { opacity:0 }, to: { opacity:1 } },
        slideIn: { from: { opacity:0, transform:"translateX(-10px)" }, to: { opacity:1, transform:"translateX(0)" } },
        float:   { "0%,100%": { transform:"translateY(0)" }, "50%": { transform:"translateY(-10px)" } },
        shimmer: { "0%": { backgroundPosition:"-200% 0" }, "100%": { backgroundPosition:"200% 0" } },
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem",
        "4xl": "2rem",
      },
    },
  },
  plugins: [],
};