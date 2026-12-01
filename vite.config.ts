/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import basicSsl from '@vitejs/plugin-basic-ssl'

export default defineConfig({
  // In HTTPS (certificato autofirmato) anche sulla rete locale, per provare dal telefono:
  // senza HTTPS il browser non dà crypto.randomUUID né gli appunti a un indirizzo come 192.168.x.x.
  plugins: [react(), basicSsl()],
  server: {
    host: true,
    // Dal telefono si apre col nome che il router dà al PC (https://desktop-rnu2fgr.station:5173), non con l'IP:
    // Supabase non rimanda il login con Google a un indirizzo che è solo un IP, anche se è nelle Redirect URLs
    allowedHosts: ['.station'],
  },
  css: {
    modules: {
      localsConvention: 'camelCaseOnly',
    },
  },
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
})
