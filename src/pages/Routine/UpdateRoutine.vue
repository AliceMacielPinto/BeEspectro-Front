<template>
  <q-page padding>
    <!-- Botão Voltar -->
    <q-btn
      flat
      dense
      color="black"
      icon="arrow_back"
      label="Voltar"
      no-caps
      class="q-mb-md"
      @click="$router.push('/rotinas/lista')"
    />

    <!-- Título -->
    <h5 class="text-primary text-bold">Editar Rotina</h5>

    <!-- Formulário -->
    <q-form @submit.prevent="updateRoutine" class="q-gutter-md q-mt-md">
      <!-- Campo Título -->
      <q-input filled v-model="routine.title" label="Título da Rotina" outlined dense required />

      <!-- Lista de Atividades -->
      <div v-for="(activity, index) in routine.activities" :key="index" class="q-mt-md">
        <q-input filled v-model="activity.name" :label="`Atividade ${index + 1}`" outlined dense />

        <!-- Duração -->
        <div class="row items-center q-gutter-sm q-mt-sm">
          <span class="text-bold">Duração</span>

          <q-btn
            round
            dense
            flat
            icon="remove"
            color="primary"
            class="duration-btn"
            @click="decreaseDuration(index)"
          />

          <q-chip color="primary" text-color="white" class="q-px-md">
            {{ activity.duration }} min
          </q-chip>

          <q-btn
            round
            dense
            flat
            icon="add"
            color="primary"
            class="duration-btn"
            @click="increaseDuration(index)"
          />
        </div>
      </div>

      <!-- Botão Nova Atividade -->
      <q-btn
        label="Nova Atividade"
        color="primary"
        text-color="white"
        rounded
        unelevated
        class="q-mt-md"
        icon="add"
        @click="addActivity"
      />

      <!-- Botões Ação -->
      <div class="row justify-end q-gutter-sm q-mt-lg">
        <q-btn label="Cancelar" color="grey" @click="$router.push('/rotinas/lista')" />
        <q-btn label="Atualizar" color="primary" type="submit" />
      </div>
    </q-form>
  </q-page>
</template>

<script>
import BeEspectroService from 'src/services/BeEspectroService'

export default {
  name: 'UpdateRoutine',
  data() {
    return {
      routine: {
        id: null,
        title: '',
        activities: [{ name: '', duration: 5 }],
        userEmail: localStorage.getItem('email') || '',
      },
    }
  },
  async mounted() {
    const id = this.$route.params.id
    try {
      const response = await BeEspectroService.GetRoutine(id)
      this.routine = response.data
    } catch (err) {
      this.$q.notify({ type: 'negative', message: 'Erro ao carregar rotina.' })
      console.error('Erro ao buscar rotina:', err)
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
    async updateRoutine() {
      try {
        await BeEspectroService.UpdateRoutine(this.routine.id, this.routine)
        this.$q.notify({
          type: 'positive',
          message: 'Rotina atualizada com sucesso!',
        })
        this.$router.push('/rotinas/lista')
      } catch (err) {
        this.$q.notify({
          type: 'negative',
          message: 'Erro ao atualizar rotina.',
        })
        console.error('Erro ao atualizar rotina:', err)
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
