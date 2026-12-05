import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import { msw } from 'msw/vite'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { vueDsfrAutoimportPreset, vueDsfrComponentResolver } from '@gouvminint/vue-dsfr/meta'

export default defineConfig({
  plugins: [
    vue(),
    // #region auto-import
    // VueDsfr sans plugin : chaque composant Dsfr* (ou VIcon) utilisé dans un template est importé
    // à la compilation. Seuls les composants réellement utilisés finissent dans le bundle.
    Components({
      dirs: [], // nos propres composants restent importés explicitement (API publique des modules)
      resolvers: [vueDsfrComponentResolver],
      dts: './src/components.d.ts', // généré : les props des composants DSFR sont vérifiées
    }),
    // Composables de VueDsfr (useScheme, useTabs) utilisables sans import.
    AutoImport({
      imports: [vueDsfrAutoimportPreset],
      vueTemplate: true,
      dts: './src/auto-imports.d.ts',
    }),
    // #endregion auto-import
    // Sert le service worker de MSW en développement (plus besoin de « msw init public/»).
    msw(),
  ],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
  },
})
