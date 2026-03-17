/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          dark: '#333333',
          lightBlue: '#9acddd',
          orange: '#efb451',
          red: '#cb5a64'
        }
      }
    },
  },
  plugins: [],
}
