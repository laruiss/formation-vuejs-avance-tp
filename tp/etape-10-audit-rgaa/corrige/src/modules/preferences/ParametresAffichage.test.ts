import { describe, it, expect, beforeEach } from 'vitest'
import { screen, within } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { afficherPage } from '@/test-application'

describe('Paramètres d’affichage', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.removeAttribute('data-fr-theme')
  })

  it('s’ouvre depuis le pied de page, rendue hors du pied de page (Teleport)', async () => {
    const utilisateur = userEvent.setup()
    await afficherPage('/')
    const pied = screen.getByRole('contentinfo')
    await utilisateur.click(within(pied).getByRole('button', { name: 'Paramètres d’affichage' }))

    const modale = await screen.findByRole('dialog', { name: 'Paramètres d’affichage' })
    expect(pied.contains(modale)).toBe(false) // téléportée dans <body>

    await utilisateur.click(within(modale).getByLabelText('Thème sombre'))
    expect(document.documentElement).toHaveAttribute('data-fr-theme', 'dark')
  })
})
