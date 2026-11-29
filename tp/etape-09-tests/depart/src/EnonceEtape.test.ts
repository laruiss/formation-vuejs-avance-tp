// Fichier recopié par « npm run enonces » (scripts/modeles) : ne pas le modifier ici.
import { describe, it, expect } from 'vitest'
import { render, screen, within, waitFor } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import EnonceEtape from './EnonceEtape.vue'

describe('Énoncé de l’étape', () => {
  it('s’ouvre depuis le bouton « Énoncé » et se ferme', async () => {
    const utilisateur = userEvent.setup()
    render(EnonceEtape)

    await utilisateur.click(screen.getByRole('button', { name: 'Énoncé' }))
    const dialogue = await screen.findByRole('dialog', { name: 'Énoncé de l’étape' })
    expect(within(dialogue).getAllByRole('heading', { level: 2, name: /^Exercice \d+/ }).length).toBeGreaterThan(0)

    await utilisateur.click(within(dialogue).getByRole('button', { name: /Fermer/ }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })
})
