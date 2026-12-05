import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import FiltreDemandes from './FiltreDemandes.vue'

describe('FiltreDemandes (deux v-model)', () => {
  it('émet update:statut et update:recherche', async () => {
    const utilisateur = userEvent.setup()
    const { emitted } = render(FiltreDemandes, { props: { statut: null, recherche: '' } })

    await utilisateur.selectOptions(screen.getByLabelText('Filtrer par statut'), 'Validée')
    expect(emitted('update:statut')?.at(-1)).toEqual(['validee'])

    await utilisateur.selectOptions(screen.getByLabelText('Filtrer par statut'), 'Tous les statuts')
    expect(emitted('update:statut')?.at(-1)).toEqual([null]) // '' devient null

    await utilisateur.type(screen.getByRole('searchbox', { name: 'Rechercher dans les titres' }), 'B')
    expect(emitted('update:recherche')?.at(-1)).toEqual(['B'])
  })
})
