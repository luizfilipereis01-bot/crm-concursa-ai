import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          yellow: {
            100: "#F1EB9C",
            200: "#F3E600",
            300: "#E1CD00",
            400: "#CFB500",
          },
          gray: {
            100: "#E8E6DF",
            200: "#D7D2CB",
            300: "#6E6259",
            400: "#3D3935",
          },
          orange: {
            100: "#FAAA8D",
            200: "#F87C56",
            300: "#F4633A",
            400: "#BE531C",
          },
        },
        background: "#F5F3EE",
      },
      borderRadius: {
        card: "8px",
        input: "6px",
        badge: "20px",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 3px 0 rgba(61,57,53,0.08), 0 1px 2px -1px rgba(61,57,53,0.06)",
        "card-hover": "0 4px 12px 0 rgba(61,57,53,0.12), 0 2px 4px -2px rgba(61,57,53,0.08)",
      },
    },
  },
  plugins: [],
};
export default config;
