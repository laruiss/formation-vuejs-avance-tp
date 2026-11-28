import { describe, it, expect, beforeEach } from 'vitest'
import { screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { afficherPage } from './test-application'
import { configurerApiSimulee } from './mocks/db'

describe('Chargement et retours utilisateur', () => {
  beforeEach(() => localStorage.clear())

  // #region erreur-reessayer
  it('affiche l’erreur de chargement de la liste et permet de réessayer', async () => {
    configurerApiSimulee({ erreurs: ['demandes.lister'] }) // l'API répond 500
    const utilisateur = userEvent.setup()
    await afficherPage('/demandes')

    expect(await screen.findByText('Chargement impossible')).toBeInTheDocument()

    configurerApiSimulee({ erreurs: [] }) // l'API est rétablie
    await utilisateur.click(screen.getByRole('button', { name: 'Réessayer' }))
    expect(await screen.findByRole('table', { name: '2 demande(s), dont 1 en attente' })).toBeInTheDocument()
  })
  // #endregion erreur-reessayer

  it('annonce la création sur la page de détail, puis l’efface à la navigation suivante', async () => {
    const utilisateur = userEvent.setup()
    const { router: routeur } = await afficherPage('/demandes/nouvelle')

    await utilisateur.type(screen.getByRole('textbox', { name: /Titre de la demande/ }), 'Clavier ergonomique')
    await utilisateur.selectOptions(screen.getByRole('combobox', { name: 'Catégorie' }), 'Matériel')
    await utilisateur.click(screen.getByRole('button', { name: 'Envoyer la demande' }))

    await screen.findByRole('heading', { level: 1, name: 'Clavier ergonomique' })
    const annonce = screen.getByText('Votre demande a été enregistrée.')
    expect(annonce.closest('[role="alert"]')).not.toBeNull() // lue par les lecteurs d'écran

    await routeur.push('/demandes')
    expect(screen.queryByText('Votre demande a été enregistrée.')).toBeNull()
  })

  it('désactive le bouton pendant l’envoi', async () => {
    configurerApiSimulee({ latenceMs: 300 })
    const utilisateur = userEvent.setup()
    await afficherPage('/demandes/nouvelle')

    await utilisateur.type(screen.getByRole('textbox', { name: /Titre de la demande/ }), 'Clavier ergonomique')
    await utilisateur.selectOptions(screen.getByRole('combobox', { name: 'Catégorie' }), 'Matériel')
    await utilisateur.click(screen.getByRole('button', { name: 'Envoyer la demande' }))

    // La règle async (titre disponible) passe d'abord par l'API ralentie, puis l'envoi commence.
    expect(await screen.findByRole('button', { name: 'Envoi en cours…' }, { timeout: 2000 })).toBeDisabled()
    expect(await screen.findByRole('heading', { level: 1, name: 'Clavier ergonomique' }, { timeout: 3000 })).toBeInTheDocument()
  })
})
