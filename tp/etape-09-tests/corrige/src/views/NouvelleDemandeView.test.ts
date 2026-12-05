import { describe, it, expect, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { afficherPage } from '@/test-application'
import { configurerApiSimulee } from '@/mocks/db'

const titre = () => screen.getByRole('textbox', { name: /Titre de la demande/ })
const categorie = () => screen.getByRole('combobox', { name: 'Catégorie' })
const envoyer = () => screen.getByRole('button', { name: 'Envoyer la demande' })

describe('Nouvelle demande (RegleJS)', () => {
  beforeEach(() => localStorage.clear())

  // #region premier-blur
  it('ne signale rien pendant la saisie, puis une erreur reliée au champ quand on le quitte', async () => {
    const utilisateur = userEvent.setup()
    await afficherPage('/demandes/nouvelle')

    await utilisateur.type(titre(), 'PC')
    expect(titre()).not.toHaveAttribute('aria-invalid') // pas d'erreur pendant la première saisie

    await utilisateur.tab() // quitte le champ : il devient « dirty »
    expect(await screen.findByText('Le titre doit contenir au moins 5 caractères.')).toBeInTheDocument()
    expect(titre()).toHaveAttribute('aria-invalid', 'true')
    expect(titre()).toHaveAccessibleDescription(expect.stringContaining('au moins 5 caractères'))

    await utilisateur.type(titre(), ' portable') // l'erreur disparaît dès que la frappe la corrige…
    await waitFor(() => expect(titre()).not.toHaveAttribute('aria-invalid')) // …après la règle async
  })
  // #endregion premier-blur

  it('signale tous les champs à l’envoi d’un formulaire vide, et relie l’erreur du select', async () => {
    const utilisateur = userEvent.setup()
    await afficherPage('/demandes/nouvelle')

    await utilisateur.click(envoyer())
    // Le message est dans un conteneur role="alert" : il est annoncé par les lecteurs d'écran.
    // (Chaque champ DsfrInputGroup a aussi le sien : on cherche donc par le texte.)
    expect((await screen.findByText('Le formulaire contient des erreurs')).closest('[role="alert"]')).not.toBeNull()
    expect(titre()).toHaveAccessibleDescription(expect.stringContaining('Le titre est obligatoire.'))
    expect(categorie()).toHaveAttribute('aria-invalid', 'true')
    expect(categorie()).toHaveAccessibleDescription('Choisissez une catégorie.')
  })

  it('vérifie auprès de l’API que le titre est disponible (règle asynchrone)', async () => {
    const utilisateur = userEvent.setup()
    await afficherPage('/demandes/nouvelle')

    await utilisateur.type(titre(), 'Badge perdu')
    await utilisateur.tab()
    expect(await screen.findByText('Une demande porte déjà ce titre.')).toBeInTheDocument()
  })

  it('crée la demande et affiche son détail', async () => {
    const utilisateur = userEvent.setup()
    await afficherPage('/demandes/nouvelle')

    await utilisateur.type(titre(), 'Clavier ergonomique')
    await utilisateur.selectOptions(categorie(), 'Matériel')
    await utilisateur.click(envoyer())

    expect(await screen.findByRole('heading', { level: 1, name: 'Clavier ergonomique' })).toBeInTheDocument()
  })

  it('affiche une alerte si l’API refuse la création', async () => {
    configurerApiSimulee({ erreurs: ['demandes.creer'] })
    const utilisateur = userEvent.setup()
    await afficherPage('/demandes/nouvelle')

    await utilisateur.type(titre(), 'Clavier ergonomique')
    await utilisateur.selectOptions(categorie(), 'Matériel')
    await utilisateur.click(envoyer())

    expect((await screen.findByText('Envoi impossible')).closest('[role="alert"]')).not.toBeNull()
  })
})
