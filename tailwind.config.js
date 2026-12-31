/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        serif: ['"Newsreader"', 'ui-serif', 'Georgia', 'Cambria', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      colors: {
        paper: {
          50: '#FCFBF9',
          100: '#F7F6F2',
          200: '#EFECE5',
          300: '#E5E1D8',
        },
        ink: {
          900: '#17191C',
          700: '#353941',
          500: '#5E6470',
          400: '#818792',
        },
        confirmed: {
          text: '#0F6346',
          bg: '#E8F5EF',
          border: '#B3DFCA',
          solid: '#157A57',
        },
        unclear: {
          text: '#8F5405',
          bg: '#FEF5E6',
          border: '#F0D39A',
          solid: '#C2780D',
        },
        missing: {
          text: '#9B2F2A',
          bg: '#FDEEEA',
          border: '#E9BEB9',
          solid: '#B93E37',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(23, 25, 28, 0.04), 0 4px 14px rgba(23, 25, 28, 0.03)',
        elevated: '0 8px 30px rgba(23, 25, 28, 0.08), 0 1px 3px rgba(23, 25, 28, 0.05)',
      },
    },
  },
  plugins: [],
};
