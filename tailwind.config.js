/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#FAF6EC",
        "paper-dim": "#F0E9D8",
        ink: "#22303C",
        "ink-soft": "#4A5A66",
        gold: "#E3A73B",
        "gold-dark": "#B8801F",
        teal: "#2F6F6B",
        "teal-dark": "#1F4E4B",
        clay: "#C1502E",
        member: {
          esposa: "#6B5CA5",
          h12: "#E3707A",
          h17: "#3D8FB0"
        }
      },
      fontFamily: {
        display: ["Fraunces", "serif"],
        body: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "monospace"]
      },
      boxShadow: {
        card: "0 2px 0 rgba(34,48,60,0.08), 0 8px 20px -8px rgba(34,48,60,0.18)"
      }
    }
  },
  plugins: []
};
