<template>
  <q-page padding class="bg-grey-2">
    <div class="row items-center justify-between q-mb-md">
      <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
      <div class="text-h6 text-primary">Pictogramas</div>
      <q-btn
        :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
        icon="add"
        label="Novo Pictograma"
        @click="showCreate = true"
      />
    </div>

    <!-- Lista de pictogramas -->
    <div class="row q-col-gutter-md">
      <div v-for="pic in pictograms" :key="pic.id" class="col-xs-6 col-sm-4 col-md-3">
        <q-card
          class="q-pa-sm column items-center cursor-pointer hover-shadow"
          @click="selectPictogram(pic)"
        >
          <q-img
            :src="pic.imageUrl || fallbackImage"
            alt="Pictograma"
            class="q-mb-sm"
            style="width: 100px; height: 100px; object-fit: contain"
          />
          <div class="text-center text-weight-medium text-subtitle1">
            {{ pic.name }}
          </div>
        </q-card>
      </div>
    </div>

    <!-- Barra de frase -->
    <PhraseBar :phrase="selectedPhrase" @speak="speakPhrase" @clear="clearPhrase" class="q-mt-xl" />

    <!-- Diálogo de criação -->
    <q-dialog v-model="showCreate" persistent>
      <q-card style="min-width: 350px" class="q-pa-md">
        <div class="text-h6 text-primary q-mb-md">Novo Pictograma</div>

        <q-input
          v-model="newPictogram.name"
          label="Palavra / Significado"
          outlined
          dense
          clearable
          class="q-mb-md"
          :rules="[(val) => !!val || 'Digite o nome do pictograma']"
        />

        <q-input
          v-model="newPictogram.imageUrl"
          label="URL da Imagem"
          outlined
          dense
          clearable
          class="q-mb-md"
        />

        <q-img
          v-if="newPictogram.imageUrl"
          :src="newPictogram.imageUrl"
          alt="Prévia"
          class="q-mb-md rounded-borders"
          style="height: 120px; object-fit: contain"
        />

        <q-input
          v-model="newPictogram.voiceUrl"
          label="URL da Voz (opcional)"
          outlined
          dense
          clearable
          class="q-mb-md"
          hint="Pode deixar vazio — o sistema falará automaticamente"
        />

        <div class="row justify-end q-gutter-sm">
          <q-btn flat label="Cancelar" color="negative" v-close-popup />
          <q-btn
            unelevated
            label="Salvar"
            :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
            @click="createPictogram"
          />
        </div>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import CommunicationServices from 'src/services/CommunicationServices'
import PhraseBar from 'src/components/Communication/PhraseBar.vue'
import { Notify } from 'quasar'

const route = useRoute()
const pictograms = ref([])
const selectedPhrase = ref([])
const showCreate = ref(false)
const fallbackImage = 'https://cdn-icons-png.flaticon.com/512/1828/1828884.png'

const newPictogram = ref({
  name: '',
  imageUrl: '',
  voiceUrl: '',
  categoryId: route.params.categoryId,
})

// 🔹 Carrega pictogramas
const loadPictograms = async () => {
  try {
    const response = await CommunicationServices.GetPictograms(route.params.categoryId)
    pictograms.value = response.data || []
  } catch (error) {
    console.error(error)
    Notify.create({ message: 'Erro ao carregar pictogramas', color: 'negative', icon: 'error' })
  }
}

// 🔹 Cria pictograma
const createPictogram = async () => {
  if (!newPictogram.value.name) {
    Notify.create({ message: 'Digite o nome do pictograma', color: 'warning', icon: 'warning' })
    return
  }

  try {
    await CommunicationServices.CreatePictogram(newPictogram.value)
    Notify.create({
      message: 'Pictograma criado com sucesso!',
      color: 'positive',
      icon: 'check_circle',
    })
    showCreate.value = false
    newPictogram.value = {
      name: '',
      imageUrl: '',
      voiceUrl: '',
      categoryId: route.params.categoryId,
    }
    await loadPictograms()
  } catch (error) {
    console.error(error)
    Notify.create({ message: 'Erro ao criar pictograma', color: 'negative', icon: 'error' })
  }
}

// 🔊 Reproduz voz (automática ou gravada)
const playVoice = (pic) => {
  if (pic.voiceUrl) {
    const audio = new Audio(pic.voiceUrl)
    audio.play().catch((err) => console.warn('Erro ao reproduzir voz:', err))
  } else {
    // Usa TTS automático se não houver arquivo
    if ('speechSynthesis' in window) {
      const utter = new SpeechSynthesisUtterance(pic.name)
      utter.lang = 'pt-BR'
      utter.rate = 1
      utter.pitch = 1
      window.speechSynthesis.speak(utter)
    }
  }
}

// 🗣️ Seleciona pictograma e fala
const selectPictogram = (pic) => {
  selectedPhrase.value.push(pic)
  playVoice(pic)
}

// 🔊 Fala frase inteira
const speakPhrase = () => {
  const fullText = selectedPhrase.value.map((p) => p.name).join(' ')
  if ('speechSynthesis' in window) {
    const utter = new SpeechSynthesisUtterance(fullText)
    utter.lang = 'pt-BR'
    utter.rate = 1
    utter.pitch = 1
    window.speechSynthesis.speak(utter)
  }
}

const clearPhrase = () => (selectedPhrase.value = [])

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
