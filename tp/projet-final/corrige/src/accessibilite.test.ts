import { describe, it, expect, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/vue'
import axe from 'axe-core'
import { afficherPage, type CompteDeTest } from './test-application'
import { configurerApiSimulee } from './mocks/db'

/**
 * Contrôle automatique avec axe-core, sur chaque page, une fois les données chargées.
 * Il ne remplace pas l'audit : jsdom ne calcule ni les couleurs (contraste désactivé), ni le focus visible,
 * et ne voit pas index.html (langue de la page). Il trouve vite les régressions les plus fréquentes.
 */
// #region axe
async function violationsAxe() {
  const { violations } = await axe.run(document.body, { rules: { 'color-contrast': { enabled: false } } })
  return violations.map((v) => `${v.id} : ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)
}
// #endregion axe

const PAGES: [string, CompteDeTest | null][] = [
  ['/', 'agent'],
  ['/demandes', 'agent'],
  ['/demandes/1', 'agent'],
  ['/demandes/nouvelle', 'agent'],
  ['/validation', 'admin'],
  ['/connexion', null],
  ['/inscription', null],
]

describe('Accessibilité (axe-core)', () => {
  beforeEach(() => localStorage.clear())

  // #region axe-pages
  it.each(PAGES)('%s : aucune violation détectée par axe', async (chemin, compte) => {
    await afficherPage(chemin, { compte })
    await screen.findByRole('heading', { level: 1 })
    await waitFor(() => expect(screen.queryByText(/^Chargement/)).toBeNull()) // chargements terminés
    expect(await violationsAxe()).toEqual([])
  })

  it('/demandes en erreur de chargement : aucune violation détectée par axe', async () => {
    configurerApiSimulee({ erreurs: ['demandes.lister'] }) // les états d'erreur s'auditent aussi
    await afficherPage('/demandes')
    await screen.findByText('Chargement impossible')
    expect(await violationsAxe()).toEqual([])
  })
  // #endregion axe-pages
})
