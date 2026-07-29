<template>
  <q-page class="regulacao-emocional-page q-pa-md">
    <!-- Header -->
    <div class="row items-center q-mb-md">
      <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
      <div class="text-h6 q-ml-sm">REGULAÇÃO EMOCIONAL</div>
    </div>

    <!-- Lista de Emojis (sempre visível) -->
    <div class="row q-gutter-sm q-mb-md scroll-x justify-start emoji-list">
      <div
        v-for="(emoji, index) in emotions"
        :key="index"
        class="emoji-wrapper"
        :class="{ selected: selectedEmotion && selectedEmotion.id === emoji.id }"
        @click="selectEmotion(emoji)"
      >
        <span class="emoji">{{ emoji.emotionImage }}</span>
      </div>

      <!-- Botão adicionar -->
      <div class="emoji-wrapper add-card flex flex-center cursor-pointer" @click="addEmoji">
        <q-icon name="add" size="2rem" color="primary" />
      </div>
    </div>

    <div v-if="emotions.length === 0" class="text-grey text-center">Nenhuma emoção cadastrada.</div>

    <!-- Detalhes da Emoção (só aparece se tiver selecionado) -->
    <div v-if="selectedEmotion">
      <div class="text-center q-mb-md">
        <span class="emoji-big">{{ selectedEmotion.emotionImage }}</span>
      </div>

      <q-card flat bordered class="emotion-details">
        <q-card-section>
          <!-- Título e descrição -->
          <div class="text-h6 text-center q-mb-sm">{{ selectedEmotion.title }}</div>
          <div class="text-body1 text-center text-grey-8 q-mb-md">
            {{ selectedEmotion.description }}
          </div>

          <!-- Situações -->
          <div class="text-subtitle2 q-mb-sm">Situações</div>
          <div v-for="(s, i) in selectedEmotion.emotionSituation" :key="i">
            <q-card
              flat
              bordered
              class="q-mb-sm"
              :style="{ backgroundColor: selectedEmotion.color + '20' }"
            >
              <q-card-section class="row items-center">
                <q-icon name="event_note" class="q-mr-sm" :color="selectedEmotion.color" />
                <div>{{ s.description }}</div>
              </q-card-section>
            </q-card>
          </div>

          <!-- O que fazer -->
          <div class="text-subtitle2 q-mt-md q-mb-sm">O que fazer</div>
          <div v-for="(a, i) in selectedEmotion.emotionToDo" :key="i">
            <q-card
              flat
              bordered
              class="q-mb-sm"
              :style="{ backgroundColor: selectedEmotion.color + '20' }"
            >
              <q-card-section class="row items-center">
                <q-icon name="lightbulb" class="q-mr-sm" :color="selectedEmotion.color" />
                <div>{{ a.description }}</div>
              </q-card-section>
            </q-card>
          </div>

          <!-- Botão voltar -->
          <div class="row justify-center q-mt-lg">
            <q-btn
              label="Voltar"
              :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
              rounded
              unelevated
              class="q-px-xl"
              @click="selectedEmotion = null"
            />
          </div>
        </q-card-section>
      </q-card>
    </div>
  </q-page>
</template>

<script>
import EmotionRegulationServices from 'src/services/EmotionRegulation'

export default {
  name: 'RegulacaoEmocionalPage',
  data() {
    return {
      emotions: [],
      selectedEmotion: null,
      userEmail: localStorage.getItem('email') || '',
    }
  },
  async mounted() {
    await this.loadEmotions()
  },
  methods: {
    async loadEmotions() {
      try {
        if (!this.userEmail) {
          this.$q.notify({ type: 'negative', message: 'Usuário não autenticado.' })
          return
        }
        const response = await EmotionRegulationServices.GetEmotionsByUser(this.userEmail)
        this.emotions = response.data
      } catch (err) {
        console.error(err)
        this.$q.notify({ type: 'negative', message: 'Erro ao carregar emoções.' })
      }
    },
    selectEmotion(emotion) {
      this.selectedEmotion = emotion
    },
    addEmoji() {
      this.$router.push('/novaEmocao')
    },
  },
}
</script>

<style scoped>
.regulacao-emocional-page {
  min-height: 100vh;
}

.scroll-x {
  overflow-x: auto;
  flex-wrap: nowrap;
  -webkit-overflow-scrolling: touch;
}

.emoji-card {
  width: 70px;
  height: 70px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.add-card {
  background: #f5f5f5;
}

.emoji {
  font-size: 2rem;
}

.emoji-big {
  font-size: 4rem;
}

.emotion-details {
  border-radius: 16px;
  background: #ffffff;
}

.emoji-list {
  position: sticky; /* fixa no topo */
  top: 0;
  background: white; /* fundo para não sobrepor */
  z-index: 10;
  padding: 8px 0;
}

.emoji-wrapper {
  width: 70px;
  height: 70px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.emoji-wrapper.selected {
  border: 2px solid var(--q-primary); /* contorno do selecionado */
}

.add-card {
  background: #f5f5f5;
  border-radius: 16px;
}

.emoji {
  font-size: 2rem;
}

.emoji-big {
  font-size: 4rem;
}
</style>
