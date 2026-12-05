// Fuseau explicite : même affichage sur tous les postes, et dans les tests.
const FORMAT = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Paris' })

/** « 13 novembre 2026 à 11:00 » */
export function formaterDateHeure(iso: string): string {
  return FORMAT.format(new Date(iso))
}
