import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        spark: "#5C1FD0",
        deep: "#2F1AA3",
        lilac: "#BA8CEE",
        ink: "#252829",
        chalk: "#F1F5F6",
        lavender: "#F4F2FF",
        border: "#E3E5E8",
        muted: "#687078",
      },
      backgroundImage: {
        "researcher-badge": "linear-gradient(115deg, #2F1AA3 15%, #BA8CEE 125%)",
        "footer-band": "linear-gradient(90deg, #2F1AA3 0%, #BA8CEE 100%)",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      maxWidth: {
        container: "1120px",
      },
      borderRadius: {
        card: "12px",
        input: "8px",
      },
    },
  },
  plugins: [],
};

export default config;
