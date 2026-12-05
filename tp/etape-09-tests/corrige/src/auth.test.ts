import { describe, it, expect, beforeEach } from 'vitest'
import { cleanup, screen, within } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { afficherPage } from './test-application'
import { configurerApiSimulee, expirerJetons } from './mocks/db'

/** Un scénario de la spec auth-fil-rouge par test. Mêmes tests aux étapes 07 (maison) et 08 (vue-auth3). */
describe('Authentification', () => {
  beforeEach(() => localStorage.clear())

  // #region acces-direct
  it('accès direct sans être connecté : connexion, puis retour à la page demandée', async () => {
    const utilisateur = userEvent.setup()
    const { router } = await afficherPage('/demandes', { compte: null })

    expect(await screen.findByRole('heading', { level: 1, name: 'Se connecter' })).toBeInTheDocument()
    expect(router.currentRoute.value.query.redirect).toBe('/demandes')

    await utilisateur.type(screen.getByLabelText('Adresse électronique'), 'agent@interieur.gouv.fr')
    await utilisateur.type(screen.getByLabelText('Mot de passe'), 'agent')
    await utilisateur.click(screen.getByRole('button', { name: 'Se connecter' }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Mes demandes' })).toBeInTheDocument()
    expect(router.currentRoute.value.fullPath).toBe('/demandes')
  })
  // #endregion acces-direct

  it('identifiants invalides : alerte annoncée, adresse conservée', async () => {
    const utilisateur = userEvent.setup()
    await afficherPage('/connexion', { compte: null })

    await utilisateur.type(screen.getByLabelText('Adresse électronique'), 'agent@interieur.gouv.fr')
    await utilisateur.type(screen.getByLabelText('Mot de passe'), 'mauvais')
    await utilisateur.click(screen.getByRole('button', { name: 'Se connecter' }))

    const message = await screen.findByText('Adresse électronique ou mot de passe incorrect.')
    expect(message.closest('[role="alert"]')).not.toBeNull()
    expect(screen.getByLabelText('Adresse électronique')).toHaveValue('agent@interieur.gouv.fr')
  })

  it('ne redirige jamais vers un autre site après la connexion', async () => {
    const utilisateur = userEvent.setup()
    const { router } = await afficherPage('/connexion?redirect=//site-malveillant.example', { compte: null })

    await utilisateur.type(screen.getByLabelText('Adresse électronique'), 'agent@interieur.gouv.fr')
    await utilisateur.type(screen.getByLabelText('Mot de passe'), 'agent')
    await utilisateur.click(screen.getByRole('button', { name: 'Se connecter' }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Bonjour Camille Martin' })).toBeInTheDocument()
    expect(router.currentRoute.value.fullPath).toBe('/')
  })

  it('inscription : compte agent créé et connecté', async () => {
    const utilisateur = userEvent.setup()
    await afficherPage('/inscription', { compte: null })

    await utilisateur.type(screen.getByLabelText(/Nom et prénom/), 'Alex Durand')
    await utilisateur.type(screen.getByLabelText(/Adresse électronique/), 'alex.durand@interieur.gouv.fr')
    await utilisateur.type(screen.getByLabelText(/Mot de passe/), 'motdepasse')
    await utilisateur.click(screen.getByRole('button', { name: 'Créer mon compte' }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Bonjour Alex Durand' })).toBeInTheDocument()
    expect(await screen.findByText('Votre compte a été créé.')).toBeInTheDocument()
    // Rôle agent : pas d'entrée « À valider » dans le menu.
    const menu = screen.getByRole('navigation', { name: 'Menu principal' })
    expect(within(menu).queryByRole('link', { name: 'À valider' })).toBeNull()
  })

  it('déconnexion, puis accès à une page protégée : retour à la connexion', async () => {
    const utilisateur = userEvent.setup()
    const { router } = await afficherPage('/')
    await screen.findByRole('heading', { level: 1, name: 'Bonjour Camille Martin' })

    // L'en-tête DSFR duplique ses liens rapides (menu mobile) : on prend le premier.
    await utilisateur.click(screen.getAllByRole('button', { name: 'Se déconnecter' })[0]!)
    expect(await screen.findByRole('heading', { level: 1, name: 'Se connecter' })).toBeInTheDocument()

    await router.push('/demandes')
    expect(router.currentRoute.value.name).toBe('connexion')
  })

  // #region roles
  it('un agent sur la page des administrateurs : accès refusé', async () => {
    await afficherPage('/validation')
    expect(await screen.findByRole('heading', { level: 1, name: 'Accès refusé' })).toBeInTheDocument()
  })

  it('un administrateur voit « À valider » et valide une demande', async () => {
    const utilisateur = userEvent.setup()
    await afficherPage('/validation', { compte: 'admin' })

    const tableau = await screen.findByRole('table', { name: '2 demande(s) en attente' })
    expect(screen.getByRole('link', { name: 'À valider' })).toBeInTheDocument()

    await utilisateur.click(within(tableau).getByRole('link', { name: 'Badge perdu' }))
    await utilisateur.click(await screen.findByRole('button', { name: 'Valider' }))

    expect(await screen.findByText('La demande a été validée.')).toBeInTheDocument()
    expect(screen.getByText('Validée')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Valider' })).toBeNull()
  })
  // #endregion roles

  it('jeton expiré : rafraîchi sans que l’utilisateur le voie', async () => {
    const { router } = await afficherPage('/')
    await screen.findByRole('heading', { level: 1, name: 'Bonjour Camille Martin' })
    expirerJetons()

    await router.push('/demandes/1')
    expect(await screen.findByRole('heading', { level: 1, name: 'Badge perdu' })).toBeInTheDocument()
  })

  // #region session-expiree
  it('rafraîchissement impossible : retour à la connexion, avec un message', async () => {
    const { router } = await afficherPage('/')
    await screen.findByRole('heading', { level: 1, name: 'Bonjour Camille Martin' })
    expirerJetons()
    configurerApiSimulee({ erreurs: ['auth.refresh'] })

    await router.push('/demandes/1')
    expect(await screen.findByRole('heading', { level: 1, name: 'Se connecter' })).toBeInTheDocument()
    expect(screen.getByText('Votre session a expiré. Reconnectez-vous pour continuer.')).toBeInTheDocument()
    expect(router.currentRoute.value.query.redirect).toBe('/demandes/1')
  })
  // #endregion session-expiree

  it('rechargement de la page : toujours connecté, sur la même page', async () => {
    await afficherPage('/demandes/1')
    await screen.findByRole('heading', { level: 1, name: 'Badge perdu' })
    cleanup() // l'application est démontée ; sessionStorage, lui, reste

    await afficherPage('/demandes/1', { compte: null })
    expect(await screen.findByRole('heading', { level: 1, name: 'Badge perdu' })).toBeInTheDocument()
  })
})
