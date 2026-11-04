import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { extend: { colors: { ink: "var(--ink)", paper: "var(--paper)", accent: "var(--accent)" } } },
  plugins: []
};
export default config;
