import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { fileURLToPath } from 'node:url'

// The gallery renders the real coded components straight from ../components/src.
// That folder has no node_modules of its own, so React is deduped to this app's copy.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@ds': fileURLToPath(new URL('../components/src', import.meta.url)) },
    dedupe: ['react', 'react-dom', '@tabler/icons-react'],
  },
  server: { fs: { allow: ['..'] } },
})
