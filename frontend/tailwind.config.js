/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f7f9f3',
          100: '#ecf1e0',
          600: '#607744',
          700: '#4f6339',
          900: '#28311f'
        }
      }
    }
  },
  plugins: []
};
