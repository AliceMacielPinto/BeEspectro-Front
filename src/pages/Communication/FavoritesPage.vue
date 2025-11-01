<template>
  <q-page padding>
    <div class="text-h6 q-mb-md">⭐ Favoritos</div>

    <div v-if="favorites.length === 0" class="text-grey text-center q-mt-lg">
      Nenhum favorito salvo ainda.
    </div>

    <div class="row q-col-gutter-md">
      <div v-for="fav in favorites" :key="fav.id" class="col-4">
        <q-card class="q-pa-sm column items-center" @click="selectFavorite(fav)">
          <img
            :src="fav.imageUrl"
            alt="Favorito"
            style="width: 80px; height: 80px"
            class="q-mb-sm"
          />
          <div class="text-center">{{ fav.word }}</div>
        </q-card>
      </div>
    </div>

    <PhraseBar :phrase="selectedPhrase" @speak="speakPhrase" @clear="clearPhrase" />
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import CommunicationServices from 'src/services/CommunicationServices'
import PhraseBar from 'src/components/Communication/PhraseBar.vue'

const favorites = ref([])
const selectedPhrase = ref([])

const userId = 1 // 🔸 Ajuste para pegar o ID do usuário logado futuramente

const loadFavorites = async () => {
  const response = await CommunicationServices.GetFavorites(userId)
  favorites.value = response.data
}

const selectFavorite = (fav) => {
  selectedPhrase.value.push(fav)
  speakText(fav.word)
}

const speakText = (text) => {
  const utter = new SpeechSynthesisUtterance(text)
  utter.lang = 'pt-BR'
  speechSynthesis.speak(utter)
}

const speakPhrase = () => {
  const fullText = selectedPhrase.value.map((p) => p.word).join(' ')
  speakText(fullText)
}

const clearPhrase = () => (selectedPhrase.value = [])

onMounted(loadFavorites)
</script>
