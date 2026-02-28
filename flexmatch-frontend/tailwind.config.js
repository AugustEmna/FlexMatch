/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: '#E3000F',
        'primary-hover': '#C0000D',
        'primary-dim': 'rgba(227, 0, 15, 0.15)',
        dark: {
          bg: '#0A0A0A',
          card: '#1A1A1A',
          elevated: '#222222',
          border: '#2E2E2E',
          sidebar: '#111111',
        },
        light: {
          bg: '#F5F5F5',
          card: '#FFFFFF',
          elevated: '#F0F0F0',
          border: '#E0E0E0',
          sidebar: '#F5F5F5',
        },
        text: {
          primary: '#FFFFFF',
          secondary: '#A0A0A0',
          dark: '#0A0A0A',
          muted: '#6B6B6B',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Plus Jakarta Sans', 'sans-serif'],
      },
      fontSize: {
        hero: ['8rem', { lineHeight: '1', fontWeight: '800' }],
        'hero-md': ['5rem', { lineHeight: '1', fontWeight: '800' }],
        'hero-sm': ['3rem', { lineHeight: '1.1', fontWeight: '800' }],
      },
      borderRadius: {
        pill: '9999px',
        card: '12px',
      },
      boxShadow: {
        card: '0 4px 24px rgba(0,0,0,0.4)',
        'card-light': '0 4px 24px rgba(0,0,0,0.08)',
        red: '0 0 20px rgba(227, 0, 15, 0.3)',
      },
      backgroundImage: {
        'hero-gym': "url('/src/assets/images/hero-gym.jpg')",
        'features-gym': "url('/src/assets/images/features-gym.jpg')",
        'auth-gym': "url('/src/assets/images/auth-gym.jpg')",
      },
    },
  },
  plugins: [],
}

