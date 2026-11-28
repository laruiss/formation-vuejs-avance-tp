import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/vue'
import StatutBadge from './StatutBadge.vue'
import type { StatutDemande } from './types'

describe('StatutBadge', () => {
  it.each<[StatutDemande, string, string]>([
    ['en_attente', 'En attente', 'fr-badge--info'],
    ['validee', 'Validée', 'fr-badge--success'],
    ['refusee', 'Refusée', 'fr-badge--error'],
  ])('%s : libellé « %s » et type DSFR %s', (statut, libelle, classe) => {
    render(StatutBadge, { props: { statut } })
    expect(screen.getByText(libelle).closest('.fr-badge')).toHaveClass('fr-badge', classe)
  })

  it('peut être réduit', () => {
    render(StatutBadge, { props: { statut: 'validee', small: true } })
    expect(screen.getByText('Validée').closest('.fr-badge')).toHaveClass('fr-badge--sm')
  })
})
