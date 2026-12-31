/** @type {import('tailwindcss').Config} */
// Brand palette: yellow #FFCC33, white, black. Greys are only black or white at reduced opacity.
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#FFCC33',
          soft: '#FFF5D6', // yellow at 20% on white
          amber: '#FFCC33',
          gold: '#FFCC33',
          lightGold: '#FFF5D6',
          black: '#000000'
        },
        mist: '#F6F6F6',   // black at 3.5% on white
        coal: '#141414',   // raised surface on black
        light: {
          bg: '#FFFFFF',
          card: '#FFFFFF',
          surface: '#F6F6F6',
          border: '#E5E5E5',
          text: '#000000',
          muted: '#595959'
        },
        dark: {
          bg: '#000000',
          card: '#141414',
          surface: '#1F1F1F',
          border: '#333333',
          text: '#FFFFFF',
          muted: '#B3B3B3'
        }
      },
      fontFamily: {
        sans: ['Archivo', 'Arial', 'sans-serif'],
        display: ['Archivo', 'Arial', 'sans-serif']
      },
      fontSize: {
        // The whole site uses these sizes: 12, 14, 16, 20, 24, 32, 48
        '2xs': ['12px', '16px'],
        xs: ['14px', '20px'],
        sm: ['14px', '20px'],
        base: ['16px', '24px'],
        lg: ['20px', '26px'],
        xl: ['20px', '26px'],
        '2xl': ['24px', '29px'],
        '3xl': ['32px', '36px'],
        '4xl': ['32px', '36px'],
        '5xl': ['48px', '50px'],
        '6xl': ['48px', '50px']
      },
      fontWeight: {
        semibold: '600',
        bold: '650',
        extrabold: '700',
        black: '750'
      },
      borderRadius: { md: '6px', lg: '8px', xl: '10px', '2xl': '14px', '3xl': '18px' },
      boxShadow: {
        'glow': '0 6px 20px -6px rgba(255, 204, 51, 0.6)',
        'premium': '0 18px 40px -18px rgba(0, 0, 0, 0.28)',
        'card': '0 1px 2px rgba(0, 0, 0, .04), 0 8px 24px -16px rgba(0, 0, 0, .18)'
      }
    },
  },
  plugins: [],
}
