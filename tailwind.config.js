/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        'sans': ['Iosevka', 'monospace'],
      },
      fontWeight: {
        'normal': '400',
        'light': '300',
      },
      colors: {
        // Your minimal color palette
        text: '#2B2A27',
        primary: '#8B1C24',
        transparent: 'transparent',
      },
      fontSize: {
        'label': ['0.875rem', { lineHeight: '1.25rem' }], // 14px for labels
        'input': ['1.125rem', { lineHeight: '1.75rem' }], // 18px for input text
        'base': ['1rem', { lineHeight: '1.5rem' }],       // 16px for body
        'lg': ['1.125rem', { lineHeight: '1.75rem' }],    // 18px for small headings
        'xl': ['1.5rem', { lineHeight: '2rem' }],         // 24px for h1
        '2xl': ['2rem', { lineHeight: '2.5rem' }],        // 32px for hero titles
      },
      spacing: {
        'input': '1rem', // Standard spacing for inputs
      }
    },
  },
  plugins: [],
}