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
  // TODO 1 — Alléger le chargement initial
  // 1. npm run build : notez la taille du fichier dist/assets/index-….css (normale et gzip).
  // 2. npm run analyse, puis ouvrez dist/stats.html : qu'est-ce qui pèse dans ce CSS ? (indice : les URL data:)
  // 3. Option build.assetsInlineLimit : une fonction (fichier) => false pour les .svg, undefined sinon.
  // 4. Reconstruisez et comparez. Dans le navigateur (onglet Réseau), combien d'icônes sont téléchargées ?
  // #endregion icones
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
  },
}))
