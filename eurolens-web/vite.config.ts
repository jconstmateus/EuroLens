import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Send API requests to the EuroLens API (ASP.NET), so the browser only talks to one port
    proxy: {
      '/currencies': 'http://localhost:5267',
      '/rates': 'http://localhost:5267',
      '/volatility': 'http://localhost:5267',
      '/unusual-days': 'http://localhost:5267',
      '/biggest-moves': 'http://localhost:5267'
    },
  },
})
