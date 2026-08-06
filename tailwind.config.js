/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#f5f0e1",
        ink: "#1f2a2e",
        teal: {
          DEFAULT: "#164b43",
          deep: "#0e332d",
          soft: "#dcece7"
        },
        coral: "#e4703a",
        gold: "#c79a2e",
        sage: "#7e9c8e",
        cream: "#fffcf5",
        line: "#d8ceb0"
      },
      boxShadow: {
        card: "0 18px 45px rgba(18, 63, 58, 0.10)",
        float: "0 24px 70px rgba(14, 51, 45, 0.20)"
      },
      backgroundImage: {
        "hero-grid": "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.15) 1px, transparent 0)"
      }
    }
  },
  plugins: []
};
