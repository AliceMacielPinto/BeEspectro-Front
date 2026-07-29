<template>
  <q-page padding>
    <!-- Linha com botões de navegação -->
    <div class="row items-center justify-between q-mb-md">
      <!-- Botão Voltar -->
      <q-btn
        flat
        dense
        color="black"
        icon="arrow_back"
        label="Voltar"
        no-caps
        @click="$router.push('/rotinas')"
      />

      <!-- Botão Listar Rotinas -->
      <q-btn
        :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
        icon="list"
        label="Listar Rotinas"
        no-caps
        unelevated
        @click="$router.push('/rotinas/lista')"
      />
    </div>

    <!-- Título -->
    <h5 class="text-primary text-bold">Cadastrar Rotina</h5>

    <!-- Formulário -->
    <q-form @submit.prevent="saveRoutine" class="q-gutter-md">
      <!-- Campo Título -->
      <q-input filled v-model="routine.title" label="Título da Rotina" outlined dense required />

      <!-- Lista de Atividades -->
      <div v-for="(activity, index) in routine.activities" :key="index" class="q-mt-md">
        <q-input filled v-model="activity.name" :label="`Atividade ${index + 1}`" outlined dense />

        <!-- Duração -->
        <div class="row items-center q-gutter-sm q-mt-sm">
          <span class="text-bold">Duração</span>

          <!-- Botão - -->
          <q-btn
            round
            dense
            flat
            icon="remove"
            :style="{ backgroundColor: 'var(--system-color)' }"
            class="duration-btn"
            @click="decreaseDuration(index)"
          />

          <!-- Chip com tempo -->
          <q-chip
            :style="{ backgroundColor: 'var(--system-color)' }"
            text-color="white"
            class="q-px-md"
          >
            {{ activity.duration }} min
          </q-chip>

          <!-- Botão + -->
          <q-btn
            round
            dense
            flat
            icon="add"
            :style="{ backgroundColor: 'var(--system-color)' }"
            class="duration-btn"
            @click="increaseDuration(index)"
          />
        </div>
      </div>

      <!-- Botão Nova Atividade -->
      <q-btn
        label="Nova Atividade"
        :style="{ backgroundColor: 'var(--system-color)' }"
        text-color="white"
        rounded
        unelevated
        class="q-mt-md"
        icon="add"
        @click="addActivity"
      />

      <!-- Botão Salvar -->
      <q-btn
        :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
        label="Salvar"
        type="submit"
        class="full-width q-mt-lg"
      />
    </q-form>
  </q-page>
</template>

<script>
import BeEspectroService from 'src/services/BeEspectroService'

export default {
  name: 'NewRoutinePage',
  data() {
    return {
      routine: {
        title: '',
        activities: [{ name: '', duration: 5 }],
        userEmail: localStorage.getItem('email') || '',
      },
    }
  },
  methods: {
    addActivity() {
      this.routine.activities.push({ name: '', duration: 5 })
    },
    increaseDuration(index) {
      this.routine.activities[index].duration += 5
    },
    decreaseDuration(index) {
      if (this.routine.activities[index].duration > 5) {
        this.routine.activities[index].duration -= 5
      }
    },
    async saveRoutine() {
      try {
        this.routine.userEmail = localStorage.getItem('email') || ''

        await BeEspectroService.CreateRoutine(this.routine)

        this.$q.notify({
          type: 'positive',
          message: 'Rotina cadastrada com sucesso!',
        })

        // limpa o formulário após salvar
        this.routine = {
          title: '',
          activities: [{ name: '', duration: 5 }],
          userEmail: localStorage.getItem('email') || '',
        }

        // redireciona para lista
        this.$router.push('/rotinas/lista')
      } catch (err) {
        console.error('Erro ao salvar rotina:', err)
        this.$q.notify({
          type: 'negative',
          message: 'Erro ao cadastrar rotina.',
        })
      }
    },
  },
}
</script>

<style scoped>
.duration-btn {
  background: white !important;
  border: 2px solid #4095c6;
}
</style>
