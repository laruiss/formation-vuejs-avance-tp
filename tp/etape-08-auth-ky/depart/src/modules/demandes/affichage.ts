import { CATEGORIES, type CategorieDemande } from './types'

const FORMAT_DATE = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' })

/** « 13 novembre 2026 » */
export function formaterDate(iso: string): string {
  return FORMAT_DATE.format(new Date(iso))
}

export function libelleCategorie(categorie: CategorieDemande): string {
  return CATEGORIES.find((c) => c.value === categorie)?.text ?? categorie
}
