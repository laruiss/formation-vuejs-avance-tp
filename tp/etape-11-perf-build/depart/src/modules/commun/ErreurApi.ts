/** Erreur renvoyée par l'API : statut HTTP, message lisible et erreurs par champ éventuelles. */
export class ErreurApi extends Error {
  readonly status: number
  readonly code: string | undefined
  readonly erreurs: Record<string, string>

  constructor(status: number, message: string, erreurs: Record<string, string> = {}, code?: string) {
    super(message)
    this.name = 'ErreurApi'
    this.status = status
    this.erreurs = erreurs
    this.code = code
  }

  static async depuisReponse(reponse: Response): Promise<ErreurApi> {
    const corps = (await reponse.json().catch(() => ({}))) as { message?: string; erreurs?: Record<string, string>; code?: string }
    return new ErreurApi(reponse.status, corps.message ?? `Erreur ${reponse.status}`, corps.erreurs, corps.code)
  }
}
