import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#1F2937',
          dark: '#1A202C',
        },
        green: {
          DEFAULT: '#059669',
          dark: '#047857',
        }
      },
    },
  },
  plugins: [],
}
export default config
