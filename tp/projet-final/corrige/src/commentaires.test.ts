import { describe, it, expect, beforeEach } from 'vitest'
import { screen, within } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { afficherPage } from './test-application'

/** Projet final : les scénarios de la spec, dans l'application entière (API simulée par MSW). */
describe('Commentaires sur une demande', () => {
  beforeEach(() => localStorage.clear())

  it('l’auteur voit les commentaires et en ajoute un, qui reste après une navigation', async () => {
    const utilisateur = userEvent.setup()
    const { router } = await afficherPage('/demandes/1')

    const section = await screen.findByRole('region', { name: 'Commentaires' })
    expect(await within(section).findAllByRole('listitem')).toHaveLength(2)

    await utilisateur.type(within(section).getByLabelText(/Votre commentaire/), 'Retrouvé, merci.')
    await utilisateur.click(within(section).getByRole('button', { name: 'Ajouter le commentaire' }))
    expect(await within(section).findByText('Retrouvé, merci.')).toBeInTheDocument()

    await router.push('/demandes')
    await router.push('/demandes/1')
    expect(await screen.findByText('Retrouvé, merci.')).toBeInTheDocument()
  })

  it('un administrateur commente la demande d’un autre agent', async () => {
    const utilisateur = userEvent.setup()
    await afficherPage('/demandes/3', { compte: 'admin' })

    const section = await screen.findByRole('region', { name: 'Commentaires' })
    await within(section).findByText('Aucun commentaire pour l’instant.')
    await utilisateur.type(within(section).getByLabelText(/Votre commentaire/), 'Accès VPN refusé : poste non équipé.')
    await utilisateur.click(within(section).getByRole('button', { name: 'Ajouter le commentaire' }))

    const ajoute = await within(section).findByText('Accès VPN refusé : poste non équipé.')
    expect(ajoute.closest('li')).toHaveTextContent('Dominique Petit')
  })
})
