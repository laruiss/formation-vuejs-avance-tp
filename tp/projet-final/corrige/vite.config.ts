import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import { msw } from 'msw/vite'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { vueDsfrAutoimportPreset, vueDsfrComponentResolver } from '@gouvminint/vue-dsfr/meta'
import { visualizer } from 'rollup-plugin-visualizer'

export default defineConfig(({ mode }) => ({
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
    // #region analyse
    // npm run analyse : rapport dist/stats.html (taille de chaque module, avant et après compression).
    mode === 'analyse' &&
      visualizer({ filename: 'dist/stats.html', gzipSize: true, template: 'treemap' }),
    // #endregion analyse
  ],
  // #region icones
  build: {
    // Par défaut, Vite intègre au CSS tout fichier de moins de 4 Ko (URL data:). Pour le DSFR, ce sont
    // 2 639 icônes SVG (1,3 Mo), téléchargées par chaque visiteur. Laissées en fichiers, une icône
    // n'est téléchargée que si elle est affichée.
    assetsInlineLimit: (fichier) => (fichier.endsWith('.svg') ? false : undefined),
  },
  // #endregion icones
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  // #region proxy
  // Avec le vrai serveur (dossier api/ à la racine) : VITE_MOCKS=false npm run dev.
  // Le front et l'API sont alors vus à la même adresse : pas de CORS à configurer.
  // Avec MSW actif, ce proxy ne sert pas : le service worker répond avant lui.
  server: {
    proxy: { '/api': 'http://127.0.0.1:3000' },
  },
  // #endregion proxy
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
  },
}))
