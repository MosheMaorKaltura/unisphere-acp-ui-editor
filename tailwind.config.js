/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Kaltura KMC Color Palette - Figma Design System
        primary: {
          DEFAULT: '#006EFA',  // Primary/Default from Figma
          dark: '#004CAD',     // Primary/Dark from Figma
          50: '#e3f2fd',
          100: '#bbdefb',
          200: '#90caf9',
          300: '#64b5f6',
          400: '#42a5f5',
          500: '#006EFA',      // Matching Figma Primary
          600: '#0058d4',
          700: '#004CAD',      // Matching Figma Primary/Dark
          800: '#003d8a',
          900: '#002e67',
        },
        // KMC Tone Scale from Figma (WCAG AA Compliant)
        tone: {
          1: '#333333',        // Tone/Tone 1 - Dark text (12.6:1 contrast - AAA)
          3: '#767676',        // Tone/Tone 3 - Gray text (4.54:1 contrast - AA) - Updated for accessibility
          4: '#949494',        // Tone/Tone 4 - Borders (3.0:1 contrast - AA) - Updated for accessibility
          7: '#F2F2F2',        // Tone/Tone 7 - Light background
          8: '#FFFFFF',        // Tone/Tone 8 - White
        },
        gray: {
          50: '#fafafa',
          100: '#f5f5f5',
          200: '#eeeeee',
          300: '#e0e0e0',
          400: '#bdbdbd',
          500: '#9e9e9e',
          600: '#757575',
          700: '#666666',
          800: '#424242',
          900: '#212121',
        }
      },
      boxShadow: {
        // Elevation/Low from Figma: 0px 1px 4px 0px rgba(0,0,0,0.24)
        'kmc': '0px 1px 4px 0px rgba(0, 0, 0, 0.24)',
        'kmc-md': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
      },
      borderRadius: {
        'kmc': '3px',  // Border radius from Figma
      },
      fontFamily: {
        'lato': ['Lato', 'sans-serif'],  // Primary font from Figma
      },
      fontSize: {
        '12': '12px',   // Button Label 1, uppercase text
        '14': '14px',   // Form labels, button text
        '15': '15px',   // Body text, form inputs
        '16': '16px',   // Body 1 Highlight
        '20': '20px',   // Headings/H2
        '24': '24px',   // Headings/H1
      },
    },
  },
  plugins: [],
}
