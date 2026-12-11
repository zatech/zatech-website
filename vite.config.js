import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import staticRoutes from './plugins/static-routes.js'

// https://vite.dev/config/
export default defineConfig({
  // Keep this list in step with the <Route> paths in src/App.jsx.
  plugins: [react(), staticRoutes(['/privacy', '/sponsorship'])],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
    exclude: [
      '**/node_modules/**',
      '**/dist/**',
      '**/tests/e2e/**',
      '**/.{idea,git,cache,output,temp}/**',
      '**/{karma,rollup,webpack,vite,vitest,jest,ava,babel,nyc,cypress,tsup,build}.config.*'
    ],
  },
})
