/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        surface: {
          primary: 'hsl(var(--color-surface-primary) / <alpha-value>)',
          secondary: 'hsl(var(--color-surface-secondary) / <alpha-value>)',
          tertiary: 'hsl(var(--color-surface-tertiary) / <alpha-value>)',
          inset: 'hsl(var(--color-surface-inset) / <alpha-value>)',
        },
        text: {
          primary: 'hsl(var(--color-text-primary) / <alpha-value>)',
          secondary: 'hsl(var(--color-text-secondary) / <alpha-value>)',
          tertiary: 'hsl(var(--color-text-tertiary) / <alpha-value>)',
          inverted: 'hsl(var(--color-text-inverted) / <alpha-value>)',
        },
        border: {
          primary: 'hsl(var(--color-border-primary) / <alpha-value>)',
          secondary: 'hsl(var(--color-border-secondary) / <alpha-value>)',
        },
        interactive: {
          bg: 'hsl(var(--color-interactive-bg) / <alpha-value>)',
          'bg-hover': 'hsl(var(--color-interactive-bg-hover) / <alpha-value>)',
          soft: 'hsl(var(--color-interactive-soft) / <alpha-value>)',
          'soft-hover': 'hsl(var(--color-interactive-soft-hover) / <alpha-value>)',
        },
        accent: {
          bg: 'hsl(var(--color-accent-bg) / <alpha-value>)',
          'bg-hover': 'hsl(var(--color-accent-bg-hover) / <alpha-value>)',
          text: 'hsl(var(--color-accent-text) / <alpha-value>)',
          icon: 'hsl(var(--color-accent-icon) / <alpha-value>)',
          soft: 'hsl(var(--color-accent-soft) / <alpha-value>)',
        },
      },
    },
  },
  plugins: [],
}
