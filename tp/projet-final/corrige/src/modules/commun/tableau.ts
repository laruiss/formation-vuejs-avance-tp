/** Une colonne d'un TableauDonnees<T> : `cle` ne peut être qu'une propriété de T. */
export interface Colonne<T> {
  cle: keyof T & string
  libelle: string
  /** La cellule nomme la ligne : rendue en <th scope="row">. */
  enTete?: boolean
}
