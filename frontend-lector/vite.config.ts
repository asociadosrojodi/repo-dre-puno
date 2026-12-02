import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'
import VitePluginHtmlEnv from 'vite-plugin-html-env'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    vue({
      // https://vuejs.org/guide/extras/web-components.html#example-vite-config
      template: {
        compilerOptions: {
          // treat any tag that starts with ire- as custom elements
          isCustomElement: (tag) => tag.startsWith('ire-'),
        },
      },
    }),
    VitePluginHtmlEnv(),
  ],

  // https://stackoverflow.com/a/70251354
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  envDir: './environments',
})
