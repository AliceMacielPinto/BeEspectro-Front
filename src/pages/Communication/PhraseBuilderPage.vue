<template>
  <q-page class="bg-grey-2">
    <div class="q-pa-md bg-white shadow-2 rounded-borders q-mb-md">
      <q-btn flat round dense icon="arrow_back" @click="$router.back()" />

      <div class="text-h6 text-primary q-mb-sm">Sua frase:</div>

      <div class="row q-col-gutter-md justify-start items-center q-mb-md">
        <div v-for="(p, i) in selectedPhrase" :key="i" class="col-auto text-center">
          <q-img
            v-if="p.imageUrl"
            :src="p.imageUrl"
            style="width: 70px; height: 70px; object-fit: contain"
            class="rounded-borders q-mb-xs"
          />
          <div class="text-subtitle2 text-weight-medium">{{ p.name }}</div>
        </div>

        <div v-if="!selectedPhrase.length" class="text-grey text-italic">
          Nenhum pictograma selecionado ainda
        </div>
      </div>

      <div class="row q-gutter-sm justify-end">
        <q-btn
          :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
          icon="volume_up"
          label="Ouvir"
          @click="speakPhrase"
        />
        <q-btn color="negative" icon="refresh" label="Limpar" @click="clearPhrase" />
        <q-btn color="accent" icon="star" label="Favoritar" @click="saveFavorite" />
      </div>
    </div>
    <!-- 🟨 Adicionar palavra manual -->
    <div class="q-pa-md bg-white shadow-1 rounded-borders q-mt-md">
      <div class="text-subtitle1 text-primary q-mb-sm">➕ Adicionar palavra manualmente:</div>
      <div class="row q-col-gutter-sm">
        <div class="col">
          <q-input
            v-model="manualText"
            label="Digite uma palavra"
            outlined
            dense
            @keyup.enter="addManualWord"
          />
        </div>
        <div class="col-auto">
          <q-btn
            :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
            label="Adicionar"
            @click="addManualWord"
          />
        </div>
      </div>
    </div>
    <!-- 🟩 Área dos pictogramas -->
    <div class="q-pa-md">
      <div class="text-h6 text-primary q-mb-sm">🖼️ Escolha pictogramas:</div>

      <div class="row q-col-gutter-md">
        <div v-for="pic in pictograms" :key="pic.id" class="col-xs-6 col-sm-3 col-md-2">
          <q-card
            class="q-pa-sm column items-center cursor-pointer hover-shadow"
            @click="addPictogram(pic)"
          >
            <q-img
              :src="pic.imageUrl"
              alt="Pictograma"
              style="width: 80px; height: 80px; object-fit: contain"
            />
            <div class="text-center text-weight-medium">{{ pic.name }}</div>
          </q-card>
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import CommunicationServices from 'src/services/CommunicationServices'
import { Notify } from 'quasar'

const pictograms = ref([])
const selectedPhrase = ref([])
const manualText = ref('')
const userId = 1 // ajustar depois

// 🧩 Carrega todos os pictogramas
const loadPictograms = async () => {
  try {
    const response = await CommunicationServices.GetAllPictograms()
    pictograms.value = response.data || []
  } catch (error) {
    console.error(error)
    Notify.create({ message: 'Erro ao carregar pictogramas', color: 'negative', icon: 'error' })
  }
}

// ➕ Adiciona pictograma à frase
const addPictogram = (pic) => {
  selectedPhrase.value.push(pic)
  playVoice(pic.name)
}

// ➕ Adiciona palavra manual
const addManualWord = () => {
  if (manualText.value.trim()) {
    selectedPhrase.value.push({ name: manualText.value, imageUrl: '' })
    playVoice(manualText.value)
    manualText.value = ''
  }
}

// 🔊 Fala texto
const playVoice = (text) => {
  if ('speechSynthesis' in window) {
    const utter = new SpeechSynthesisUtterance(text)
    utter.lang = 'pt-BR'
    utter.rate = 1
    utter.pitch = 1
    window.speechSynthesis.speak(utter)
  }
}

// 🗣️ Fala frase completa
const speakPhrase = () => {
  const fullText = selectedPhrase.value.map((p) => p.name).join(' ')
  playVoice(fullText)
}

// ♻️ Limpa frase
const clearPhrase = () => {
  selectedPhrase.value = []
}

// ⭐ Salva favorita
const saveFavorite = async () => {
  if (!selectedPhrase.value.length) return

  const phraseText = selectedPhrase.value.map((p) => p.name).join(' ')
  const favorite = {
    userId,
    text: phraseText,
    imageUrl: selectedPhrase.value[0]?.imageUrl || '',
  }

  await CommunicationServices.AddFavorite(favorite)
  Notify.create({
    message: 'Frase salva como favorita!',
    color: 'positive',
    icon: 'star',
  })
}

onMounted(loadPictograms)
</script>

<style scoped>
.hover-shadow {
  transition:
    transform 0.2s,
    box-shadow 0.3s;
  border-radius: 16px;
}
.hover-shadow:hover {
  transform: translateY(-4px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
}
</style>
