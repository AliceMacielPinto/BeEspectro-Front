<template>
  <q-page class="story-page">
    <div v-if="story && currentScene" class="scene-wrapper">
      <!-- Imagem de fundo -->
      <img
        v-if="currentScene?.sceneImage"
        :src="getImageUrl(currentScene.sceneImage)"
        alt="Cena"
        class="scene-bg"
      />

      <!-- Conteúdo sobreposto -->
      <div class="scene-overlay column justify-between">
        <!-- Texto da cena -->
        <div class="text-center q-pa-md scene-text-box">
          <div class="text-subtitle1 text-bold">
            {{ currentScene.sceneText }}
          </div>
        </div>

        <!-- Escolhas -->
        <div class="row justify-around q-pa-md choices-container">
          <div
            v-for="(choice, index) in currentScene?.emotionChoices || []"
            :key="index"
            class="choice-card cursor-pointer"
            @click="chooseOption(choice)"
          >
            <div
              class="choice-img"
              :style="{ backgroundImage: `url('${getImageUrl(choice.choiceImage)}')` }"
            ></div>
            <div class="choice-text text-bold">
              {{ choice.choiceText }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Tela final -->
    <div v-else-if="finished" class="text-center end-screen">
      <div class="text-h5 text-positive q-mb-sm">🎉 Fim da História!</div>
      <div class="text-subtitle2 text-grey q-mb-lg">Você concluiu a história de emoções.</div>
      <q-btn
        :style="{ backgroundColor: 'var(--system-color)' }"
        label="Voltar às Histórias"
        @click="voltar"
      />
    </div>

    <q-inner-loading :showing="loading" />
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import EmotionServices from 'src/services/EmotionServices'
import { useQuasar } from 'quasar'

const $q = useQuasar()
const route = useRoute()
const router = useRouter()

const story = ref(null)
const currentScene = ref(null)
const loading = ref(false)
const finished = ref(false)

// Fallback que SEMPRE funciona
const fallbackImage = 'https://img.freepik.com/vetores-gratis/fundo-abstrato-azul_1393-339.jpg'

// FUNÇÃO SIMPLES E EFETIVA - SEM ERROS ESLINT
const getImageUrl = (driveUrl) => {
  if (!driveUrl) return fallbackImage

  if (driveUrl.startsWith('http') && !driveUrl.includes('drive.google.com')) {
    return driveUrl
  }

  const idMatch = driveUrl.match(/\/d\/([a-zA-Z0-9_-]+)/) || driveUrl.match(/id=([a-zA-Z0-9_-]+)/)
  if (idMatch && idMatch[1]) {
    return `https://drive.google.com/uc?export=view&id=${idMatch[1]}`
  }

  return fallbackImage
}

// Função para ler texto em voz alta
const playVoice = (text) => {
  if ('speechSynthesis' in window) {
    const utter = new SpeechSynthesisUtterance(text)
    utter.lang = 'pt-BR'
    utter.rate = 1
    utter.pitch = 1
    window.speechSynthesis.speak(utter)
  }
}

const loadStory = async () => {
  loading.value = true
  try {
    const id = route.params.id
    const response = await EmotionServices.GetStory(id)

    story.value = response.data

    if (story.value.emotionScenes.length > 0) {
      currentScene.value = story.value.emotionScenes[0]
      playVoice(currentScene.value.sceneText)
    }
    console.log('HISTÓRIA: ', story.value)
  } catch (error) {
    console.error(error)
    $q.notify({ type: 'negative', message: 'Erro ao carregar história.' })
  } finally {
    loading.value = false
  }
}

// Escolha de opção
const chooseOption = async (choice) => {
  if (choice.resultType === 'positivo') {
    $q.notify({ type: 'positive', message: 'Boa escolha!' })
  } else if (choice.resultType === 'negativo') {
    $q.notify({ type: 'warning', message: 'Hmm... essa escolha não parece boa.' })
  }

  if (choice.nextSceneId) {
    const next = story.value.emotionScenes.find((s) => s.id === choice.nextSceneId)
    if (next) {
      currentScene.value = next
      playVoice(next.sceneText)
    } else {
      finished.value = true
      playVoice('Parabéns! Você terminou a história!')
    }
  } else {
    finished.value = true
    playVoice('Parabéns! Você terminou a história!')
  }
}

// Voltar para lista de histórias
const voltar = () => router.push('/emotion-stories')

// Ao montar, carrega história
onMounted(() => loadStory())
</script>

<style scoped>
.story-page {
  position: relative;
  height: 100vh;
  width: 100%;
  overflow: hidden;
  background: #b3e5fc;
}

.scene-wrapper {
  position: relative;
  height: 100vh;
  width: 100%;
}

.scene-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover; /* Faz a imagem cobrir todo o fundo */
}

.scene-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: flex-start; /* 👈 mantém o conteúdo no topo */
  align-items: center;
  padding-top: 20px;
  color: white;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.7);
}

/* Caixa de texto */
.scene-text-box {
  background: rgba(33, 150, 243, 0.95);
  border-radius: 20px;
  padding: 16px 20px;
  color: white;
  margin: 0 auto 20px auto; /* 👈 adiciona margem abaixo do texto */
  backdrop-filter: blur(10px);
  border: 2px solid rgba(255, 255, 255, 0.3);
  max-width: 90%;
  text-align: center;
}

/* Container das escolhas logo abaixo do texto */
.choices-container {
  display: flex;
  justify-content: center; /* 👈 centraliza os cards */
  flex-wrap: wrap; /* 👈 quebra linha se necessário */
  gap: 16px; /* 👈 espaço entre os cards */
  background: rgba(255, 255, 255, 0.25);
  border-radius: 20px;
  padding: 16px;
  backdrop-filter: blur(10px);
  border: 2px solid rgba(255, 255, 255, 0.2);
}

/* Cada card */
.choice-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
  padding: 12px;
  width: 110px;
  transition: all 0.3s ease;
  border: 3px solid transparent;
}

.choice-card:hover {
  transform: scale(1.1);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
  border-color: #2196f3;
}

/* Imagem dentro do card */
.choice-img {
  width: 80px;
  height: 80px;
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  border-radius: 10px;
  border: 2px solid #2196f3;
}

/* Texto do card */
/* Remove sombra do texto dentro das escolhas */
.choice-text {
  text-align: center;
  margin-top: 8px;
  color: #01579b;
  font-size: 0.85em;
  font-weight: bold;
  text-shadow: none !important; /* 👈 remove a sombra herdada */
}

.end-screen {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background: linear-gradient(135deg, #b3e5fc 0%, #81d4fa 100%);
}
</style>
