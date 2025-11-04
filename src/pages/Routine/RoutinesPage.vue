<template>
  <q-page padding>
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

    <div v-if="routine" class="q-pa-md">
      <h5 class="text-primary text-bold">{{ routine.title }}</h5>

      <q-list bordered separator>
        <q-item v-for="(act, i) in routine.activities" :key="i">
          <q-item-section>
            <q-item-label>{{ act.name }}</q-item-label>
            <q-item-label caption>{{ act.duration }} minutos</q-item-label>
          </q-item-section>
        </q-item>
      </q-list>

      <div class="row q-gutter-sm q-mt-md">
        <q-btn
          label="Editar"
          :style="{ backgroundColor: 'var(--system-color)' }"
          @click="$router.push(`/editarRotina/${routine.id}`)"
        />
        <q-btn label="Excluir" color="negative" @click="deleteRoutine" />
      </div>
    </div>

    <div v-else class="text-center q-pa-md">
      <q-spinner :style="{ backgroundColor: 'var(--system-color)' }" size="40px" />
      <div class="q-mt-md">Carregando rotina...</div>
    </div>
  </q-page>
</template>

<script>
import BeEspectroService from 'src/services/BeEspectroService'

export default {
  name: 'RoutinesPage',
  data() {
    return {
      routine: null,
    }
  },
  async mounted() {
    const id = this.$route.params.id
    try {
      const res = await BeEspectroService.GetRoutine(id)
      this.routine = res.data
    } catch (err) {
      console.error('Erro ao carregar rotina:', err)
      this.$q.notify({ type: 'negative', message: 'Erro ao carregar rotina.' })
    }
  },
  methods: {
    async deleteRoutine() {
      try {
        await BeEspectroService.DeleteRoutine(this.routine.id)
        this.$q.notify({ type: 'positive', message: 'Rotina excluída com sucesso!' })
        this.$router.push('/rotinas/lista')
      } catch (err) {
        console.error('Erro ao excluir rotina:', err)
        this.$q.notify({ type: 'negative', message: 'Erro ao excluir rotina.' })
      }
    },
  },
}
</script>
