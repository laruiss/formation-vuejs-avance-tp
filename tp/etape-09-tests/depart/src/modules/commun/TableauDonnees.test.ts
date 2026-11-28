import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/vue'
import { defineComponent, h } from 'vue'
import TableauDonnees from './TableauDonnees.vue'
import type { Colonne } from './tableau'

// Un autre type que Demande : le composant est générique.
type Agent = { matricule: string; nom: string; actif: boolean }
const AGENTS: Agent[] = [
  { matricule: 'A1', nom: 'Camille Martin', actif: true },
  { matricule: 'A2', nom: 'Dominique Petit', actif: false },
]

// #region typage
// Vérifié par vue-tsc (npm run build) : une colonne ne peut désigner qu'une propriété de T.
const COLONNES: Colonne<Agent>[] = [
  { cle: 'nom', libelle: 'Nom', enTete: true },
  { cle: 'actif', libelle: 'Actif' },
]
// @ts-expect-error « age » n'est pas une propriété d'Agent
const _colonneInvalide: Colonne<Agent> = { cle: 'age', libelle: 'Âge' }
// #endregion typage

function rendre(avecSlot: boolean) {
  const props = { titre: 'Agents', colonnes: COLONNES, lignes: AGENTS, cleLigne: 'matricule' as const }
  const slots = avecSlot
    ? { cellule: ({ cle, ligne }: { cle: keyof Agent; ligne: Agent }) => (cle === 'actif' ? (ligne.actif ? 'Oui' : 'Non') : ligne[cle]) }
    : {}
  // h() ne sait pas inférer T d'un composant générique : on le laisse au template dans l'application.
  render(defineComponent(() => () => h(TableauDonnees as never, props, slots)))
}

describe('TableauDonnees<T>', () => {
  it('produit un tableau DSFR nommé, avec des en-têtes de ligne', () => {
    rendre(false)
    const tableau = screen.getByRole('table', { name: 'Agents' })
    expect(within(tableau).getByRole('rowheader', { name: 'Camille Martin' })).toBeInTheDocument()
    expect(within(tableau).getAllByText('true')).toHaveLength(1) // sans slot : la valeur brute
  })

  it('passe au slot « cellule » la clé et la ligne typée', () => {
    rendre(true)
    const tableau = screen.getByRole('table', { name: 'Agents' })
    expect(within(tableau).getByText('Oui')).toBeInTheDocument()
    expect(within(tableau).getByText('Non')).toBeInTheDocument()
  })
})
