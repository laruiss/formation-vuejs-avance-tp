<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useRegle } from '@regle/core'
import { email, minLength, required, withMessage } from '@regle/rules'
import { useAuth } from '@/modules/auth'
import { useAnnoncesStore } from '@/modules/annonces'

const auth = useAuth()
const router = useRouter()
const annonces = useAnnoncesStore()

const formulaire = reactive({ nom: '', email: '', motDePasse: '' })
const { r$ } = useRegle(
  formulaire,
  {
    nom: { required: withMessage(required, 'Le nom est obligatoire.') },
    email: {
      required: withMessage(required, 'L’adresse électronique est obligatoire.'),
      email: withMessage(email, 'Format attendu : nom@domaine.fr'),
    },
    motDePasse: {
      required: withMessage(required, 'Le mot de passe est obligatoire.'),
      minLength: withMessage(minLength(8), ({ $params: [min] }) => `Au moins ${min} caractères.`),
    },
  },
  { autoDirty: false, lazy: true },
)

const erreur = ref<string | null>(null)
const enCours = ref(false)

async function creerCompte() {
  const { valid, data } = await r$.$validate()
  if (!valid) return
  enCours.value = true
  erreur.value = null
  try {
    await auth.inscription(data.nom, data.email, data.motDePasse)
    await router.push({ name: 'accueil' })
    annonces.annoncer('success', 'Votre compte a été créé.')
  } catch (e) {
    erreur.value = e instanceof Error ? e.message : 'Inscription impossible.'
  } finally {
    enCours.value = false
  }
}
</script>

<template>
  <h1>Créer un compte</h1>
  <p class="fr-text--sm">Tous les champs sont obligatoires.</p>

  <DsfrAlert v-if="erreur" type="error" title="Inscription impossible" title-tag="h2" :description="erreur" alert class="fr-mb-4w" />

  <form novalidate @submit.prevent="creerCompte">
    <DsfrInputGroup
      v-model="r$.nom.$value"
      label="Nom et prénom"
      label-visible
      autocomplete="name"
      :error-message="r$.nom.$errors"
      @blur="r$.nom.$touch()"
    />
    <DsfrInputGroup
      v-model="r$.email.$value"
      label="Adresse électronique"
      label-visible
      hint="Format attendu : nom@domaine.fr"
      type="email"
      autocomplete="email"
      :error-message="r$.email.$errors"
      @blur="r$.email.$touch()"
    />
    <DsfrInputGroup
      v-model="r$.motDePasse.$value"
      label="Mot de passe"
      label-visible
      hint="8 caractères minimum"
      type="password"
      autocomplete="new-password"
      :error-message="r$.motDePasse.$errors"
      @blur="r$.motDePasse.$touch()"
    />
    <DsfrButton type="submit" :label="enCours ? 'Création en cours…' : 'Créer mon compte'" :disabled="enCours" />
  </form>
</template>
