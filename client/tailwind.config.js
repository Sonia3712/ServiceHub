/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        base: "#14151A",
        surface: "#1C1E26",
        surface2: "#23262F",
        line: "#2E313D",
        ink: "#F2F0EA",
        muted: "#8B8D98",
        work: "#E8A33D",
        learn: "#4FA98C",
      },
      fontFamily: {
        display: ["Fraunces", "serif"],
        body: ["Inter", "sans-serif"],
        mono: ["'IBM Plex Mono'", "monospace"],
      },
    },
  },
  plugins: [],
};
