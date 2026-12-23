import tailwindcss from '@tailwindcss/vite'

const proxy = { '/api': 'http://127.0.0.1:3000' }

export default {
  base: './',
  plugins: [tailwindcss()],
  esbuild: { jsx: 'automatic' },
  server: { proxy },
  preview: { proxy }
}
