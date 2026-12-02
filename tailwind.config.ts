import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        vidro: "var(--vidro)",
        term: {
          bg: "#0c0c0c",
          panel: "#1f1f1f",
          line: "#3a3a3a",
          fg: "#cccccc",
          dim: "#767676",
          neon: "#61d6d6",
          amber: "#f9f1a5",
          danger: "#e74856",
          ink: "#0c0c0c",
        },
        // Design System "Editorial Técnico": os nomes bh-* foram mantidos, mas apontam para os tokens
        // (variáveis em globals.css), então o site inteiro troca de tema sem mexer nos componentes.
        bh: {
          void: "rgb(var(--fundo-rgb) / <alpha-value>)",
          surface: "rgb(var(--superficie-rgb) / <alpha-value>)",
          line: "rgb(var(--borda-rgb) / <alpha-value>)",
          ember: "rgb(var(--acento-rgb) / <alpha-value>)",
          amber: "rgb(var(--destaque-rgb) / <alpha-value>)",
          flare: "rgb(var(--texto-rgb) / <alpha-value>)",
          plasma: "rgb(var(--erro-rgb) / <alpha-value>)",
          text: "rgb(var(--texto-rgb) / <alpha-value>)",
          mute: "rgb(var(--texto-2-rgb) / <alpha-value>)",
          star: "rgb(var(--texto-2-rgb) / <alpha-value>)",
        },
      },
      keyframes: {
        // o buraco negro cresce enquanto o site carrega
        approach: {
          "0%": { transform: "scale(0.15)", opacity: "0" },
          "15%": { opacity: "1" },
          "100%": { transform: "scale(2.3)", opacity: "1" },
        },
      },
      animation: {
        approach: "approach 3.2s cubic-bezier(0.55, 0, 0.9, 0.45) infinite",
      },
      fontFamily: {
        display: ["var(--font-body)", "system-ui", "-apple-system", "sans-serif"], // corpo (Plus Jakarta Sans)
        heading: ["var(--font-display)", "system-ui", "sans-serif"], // títulos (Space Grotesk)
        code: ["var(--font-mono)", "ui-monospace", "Menlo", "monospace"],
        mono: ["Cascadia Mono", "Consolas", "var(--font-mono)", "ui-monospace", "Menlo", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
