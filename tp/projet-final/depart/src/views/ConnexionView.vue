<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuth } from '@/modules/auth'

const auth = useAuth()
const route = useRoute()
const router = useRouter()

const email = ref('')
const motDePasse = ref('')
const erreur = ref<string | null>(null)
const enCours = ref(false)

const sessionExpiree = computed(() => route.query.raison === 'session-expiree')

// #region destination
/** La page demandée avant la connexion. Uniquement un chemin interne : jamais une redirection vers un autre site. */
function destination(): string {
  const { redirect } = route.query
  const interne = typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//')
  return interne ? redirect : '/'
}
// #endregion destination

// #region connexion
async function seConnecter() {
  enCours.value = true
  erreur.value = null
  try {
    await auth.connexion(email.value, motDePasse.value)
    await router.replace(destination()) // replace : « Précédent » ne ramène pas au formulaire
  } catch (e) {
    erreur.value = e instanceof Error ? e.message : 'Connexion impossible.'
    motDePasse.value = '' // l'adresse saisie, elle, est conservée
  } finally {
    enCours.value = false
  }
}
// #endregion connexion
</script>

<template>
  <h1>Se connecter</h1>

  <DsfrAlert
    v-if="sessionExpiree"
    type="info"
    description="Votre session a expiré. Reconnectez-vous pour continuer."
    small
    alert
    class="fr-mb-4w"
  />
  <!-- #region erreur -->
  <DsfrAlert v-if="erreur" type="error" title="Connexion impossible" title-tag="h2" :description="erreur" alert class="fr-mb-4w" />
  <!-- #endregion erreur -->

  <form novalidate class="fr-mb-4w" @submit.prevent="seConnecter">
    <DsfrInputGroup v-model="email" label="Adresse électronique" label-visible type="email" autocomplete="username" />
    <DsfrInputGroup
      v-model="motDePasse"
      label="Mot de passe"
      label-visible
      type="password"
      autocomplete="current-password"
    />
    <DsfrButton type="submit" :label="enCours ? 'Connexion en cours…' : 'Se connecter'" :disabled="enCours" />
  </form>

  <p>
    Pas encore de compte ?
    <RouterLink :to="{ name: 'inscription' }" class="fr-link">Créer un compte</RouterLink>
  </p>

  <DsfrCallout title="Comptes de test" title-tag="h2">
    <p>Agent : agent@interieur.gouv.fr, mot de passe « agent ».</p>
    <p>Administrateur : admin@interieur.gouv.fr, mot de passe « admin ».</p>
  </DsfrCallout>
</template>
