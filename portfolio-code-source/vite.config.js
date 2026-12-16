import { defineConfig } from 'vite'

// base './' : le site fonctionne depuis la racine du dossier www d'OVH
export default defineConfig({
  base: './',
  build: { outDir: 'dist', assetsDir: 'assets' },
})
