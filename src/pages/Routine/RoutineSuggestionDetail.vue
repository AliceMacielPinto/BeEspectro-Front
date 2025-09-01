<template>
  <q-page padding>
    <!-- Botão Voltar -->
    <q-btn
      flat
      dense
      round
      color="black"
      icon="arrow_back"
      label="Voltar"
      no-caps
      @click="$router.push('/rotinas')"
      class="q-mb-md"
    />

    <!-- Título -->
    <h6 class="text-primary text-bold q-mb-md">
      {{ title.toUpperCase() }}
    </h6>

    <!-- Lista de Atividades -->
    <div v-for="(activity, index) in activities" :key="index" class="row items-center q-my-md">
      <!-- Radio -->
      <q-radio v-model="selected" :val="index" color="primary" size="md" class="q-mr-sm" />

      <!-- Texto + Botões -->
      <div class="row items-center">
        <span class="text-h6 q-mr-sm"> {{ activity.name }} por </span>
        <q-badge color="primary" align="middle" class="q-mx-xs">
          {{ activity.duration }}
        </q-badge>
        <span class="text-h6">minutos</span>

        <!-- Ajuste de duração -->
        <q-btn
          round
          dense
          outline
          size="md"
          color="primary"
          icon="add"
          class="q-ml-md"
          @click="addTime(index)"
        />
        <q-btn
          round
          dense
          outline
          size="md"
          color="primary"
          icon="remove"
          class="q-ml-xs"
          @click="removeTime(index)"
        />

        <!-- Botões Timer -->
        <q-btn
          v-if="runningIndex !== index"
          round
          dense
          flat
          size="md"
          color="green"
          icon="play_arrow"
          class="q-ml-md"
          @click="startTimer(index)"
        />

        <q-btn
          v-if="runningIndex === index"
          round
          dense
          flat
          size="md"
          color="red"
          icon="stop"
          class="q-ml-md"
          @click="stopTimer"
        />

        <!-- Timer em execução -->
        <div v-if="runningIndex === index" class="q-ml-md text-bold text-green">
          {{ formatTime(timeLeft) }}
        </div>
      </div>
    </div>

    <!-- Botão Salvar -->
    <q-btn
      color="primary"
      label="Salvar como rotina"
      class="full-width q-mt-lg"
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
