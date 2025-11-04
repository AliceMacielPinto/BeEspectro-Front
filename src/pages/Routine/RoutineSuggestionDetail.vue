<template>
  <q-page padding class="bg-grey-2">
    <div class="row items-center q-mb-md">
      <q-btn flat round dense icon="arrow_back" @click="$router.push('/rotinas')" />
      <div class="text-h6 text-primary q-ml-sm">{{ title }}</div>
    </div>

    <!-- Lista de Atividades em Cards -->
    <div class="column q-gutter-md">
      <q-card
        v-for="(activity, index) in activities"
        :key="index"
        class="q-pa-md rounded-borders shadow-2 hover-card"
      >
        <div class="row items-center no-wrap">
          <q-radio
            v-model="selected"
            :val="index"
            :style="{ backgroundColor: 'var(--system-color)' }"
            size="md"
            class="q-mr-sm"
          />
          <div class="col text-subtitle1">
            {{ activity.name }} por
            <q-badge
              :style="{ backgroundColor: 'var(--system-color)' }"
              align="middle"
              class="q-ml-xs"
            >
              {{ activity.duration }}
            </q-badge>
            min
          </div>
        </div>

        <q-separator spaced />

        <!-- Botões e Timer -->
        <div class="row items-center q-gutter-sm">
          <q-btn
            round
            dense
            outline
            size="sm"
            :style="{ backgroundColor: 'var(--system-color)' }"
            icon="add"
            @click="addTime(index)"
          />
          <q-btn
            round
            dense
            outline
            size="sm"
            :style="{ backgroundColor: 'var(--system-color)' }"
            icon="remove"
            @click="removeTime(index)"
          />

          <q-btn
            v-if="runningIndex !== index"
            round
            dense
            flat
            size="sm"
            color="green"
            icon="play_arrow"
            @click="startTimer(index)"
          />
          <q-btn
            v-if="runningIndex === index"
            round
            dense
            flat
            size="sm"
            color="red"
            icon="stop"
            @click="stopTimer"
          />

          <div v-if="runningIndex === index" class="text-bold text-green q-ml-sm">
            {{ formatTime(timeLeft) }}
          </div>
        </div>
      </q-card>
    </div>

    <!-- Botão Salvar -->
    <q-btn
      :style="{ backgroundColor: 'var(--system-color)' }"
      label="Salvar como rotina"
      class="full-width q-mt-xl"
      size="lg"
      unelevated
      rounded
      @click="saveRoutine"
    />
  </q-page>
</template>

<script>
import BeEspectroService from 'src/services/BeEspectroService'

export default {
  name: 'RoutineSuggestionDetail',
  data() {
    return {
      selected: null,
      timer: null,
      timeLeft: 0,
      runningIndex: null,
      suggestions: {
        autocuidado: {
          title: 'Autocuidado',
          activities: [
            { name: 'Escovar os dentes', duration: 5 },
            { name: 'Tomar um banho relaxante', duration: 15 },
            { name: 'Cuidar da pele', duration: 10 },
            { name: 'Organizar os materiais pessoais', duration: 10 },
          ],
        },
        calmas: {
          title: 'Atividades Calmas',
          activities: [
            { name: 'Meditar', duration: 5 },
            { name: 'Desenhar', duration: 15 },
            { name: 'Alongar', duration: 15 },
          ],
        },
        fisicas: {
          title: 'Atividades Físicas',
          activities: [
            { name: 'Caminhar ao ar livre', duration: 20 },
            { name: 'Pular corda', duration: 10 },
            { name: 'Fazer polichinelos', duration: 5 },
          ],
        },
        socializacao: {
          title: 'Socialização',
          activities: [
            { name: 'Conversar com um amigo', duration: 15 },
            { name: 'Ligar para um parente', duration: 10 },
            { name: 'Participar de um jogo em grupo', duration: 20 },
          ],
        },
      },
    }
  },
  computed: {
    categoria() {
      return this.$route.params.categoria || 'autocuidado'
    },
    title() {
      return this.suggestions[this.categoria].title
    },
    activities() {
      return this.suggestions[this.categoria].activities
    },
  },
  methods: {
    addTime(index) {
      this.activities[index].duration += 5
    },
    removeTime(index) {
      if (this.activities[index].duration > 5) {
        this.activities[index].duration -= 5
      }
    },
    async saveRoutine() {
      if (this.selected === null) {
        this.$q.notify({
          type: 'warning',
          message: 'Selecione uma atividade para salvar',
        })
        return
      }

      try {
        const routine = {
          title: this.title,
          activities: [this.activities[this.selected]],
          userEmail: localStorage.getItem('email'),
        }

        await BeEspectroService.CreateRoutine(routine)

        this.$q.notify({
          type: 'positive',
          message: 'Rotina salva em Minhas Rotinas!',
        })

        this.$router.push('/rotinas/lista')
      } catch (err) {
        console.error('Erro ao salvar rotina:', err)
        this.$q.notify({
          type: 'negative',
          message: 'Erro ao salvar rotina',
        })
      }
    },
    startTimer(index) {
      if (this.timer) clearInterval(this.timer)

      this.runningIndex = index
      this.timeLeft = this.activities[index].duration * 60

      this.timer = setInterval(() => {
        if (this.timeLeft > 0) {
          this.timeLeft--
        } else {
          clearInterval(this.timer)
          this.runningIndex = null
          this.$q.notify({
            type: 'positive',
            message: `Atividade "${this.activities[index].name}" concluída!`,
          })
        }
      }, 1000)
    },
    stopTimer() {
      if (this.timer) {
        clearInterval(this.timer)
        this.timer = null
      }
      this.runningIndex = null
      this.timeLeft = 0
      this.$q.notify({
        type: 'warning',
        message: 'Timer interrompido',
      })
    },
    formatTime(seconds) {
      const m = Math.floor(seconds / 60)
        .toString()
        .padStart(2, '0')
      const s = (seconds % 60).toString().padStart(2, '0')
      return `${m}:${s}`
    },
  },
}
</script>

<style scoped>
.hover-card:hover {
  transform: translateY(-2px);
  transition: 0.3s ease;
  box-shadow: 0px 4px 15px rgba(0, 0, 0, 0.1);
}
</style>
