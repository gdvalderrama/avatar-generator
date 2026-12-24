import { defineConfig } from 'vite'
import { fileURLToPath, URL } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { quasar, transformAssetUrls } from '@quasar/vite-plugin'

export default defineConfig({
  base: process.env.NODE_ENV === 'production' ? '/avatar-generator/' : '/',
  build: {
    // Keep alpaca layers as separate files so the browser loads only the
    // styles in use instead of every image inlined in the JS bundle.
    assetsInlineLimit: (file) => (file.includes('/assets/alpaca/') ? false : undefined)
  },
  plugins: [
    vue({ template: { transformAssetUrls } }),
    quasar({
      sassVariables: fileURLToPath(new URL('src/styles/quasar.variables.scss', import.meta.url))
    })
  ]
})
