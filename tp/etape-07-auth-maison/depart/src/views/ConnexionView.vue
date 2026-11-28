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
// TODO 3 — Se connecter (tests : src/auth.test.ts)
// 1. destination() : la page demandée (route.query.redirect), à condition que ce soit un chemin interne
//    (commence par « / » mais pas par « // ») ; sinon « / ». Pourquoi ? Essayez /connexion?redirect=//exemple.org
// 2. seConnecter() : auth.connexion(email, motDePasse), puis router.replace(destination()).
//    En cas d'échec : le message de l'erreur dans `erreur`, et le mot de passe vidé (l'adresse est conservée).
//    `enCours` désactive le bouton pendant l'appel.
function destination(): string {
  return '/'
}

async function seConnecter() {}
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
  <DsfrAlert v-if="erreur" type="error" title="Connexion impossible" :description="erreur" alert class="fr-mb-4w" />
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
