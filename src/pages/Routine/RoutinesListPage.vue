<template>
  <q-page padding>
    <!-- Linha com Voltar e Nova Rotina -->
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

      <!-- Botão Nova Rotina -->
      <q-btn
        :style="{ backgroundColor: 'var(--system-color)' }"
        icon="add"
        label="Nova Rotina"
        no-caps
        unelevated
        @click="$router.push('/novaRotina')"
      />
    </div>

    <!-- Título -->
    <h5 class="text-primary text-bold">Minhas Rotinas</h5>

    <!-- Lista de rotinas -->
    <div v-if="routines.length > 0" class="q-mt-md">
      <q-list bordered separator>
        <q-item v-for="routine in routines" :key="routine.id">
          <q-item-section>
            <!-- Título da rotina -->
            <q-item-label class="text-bold">{{ routine.title }}</q-item-label>

            <!-- Atividades -->
            <div v-for="(activity, idx) in routine.activities" :key="idx" class="q-ml-md q-mt-xs">
              <q-item-label caption>
                {{ activity.name }} —
                <span class="text-primary">{{ activity.duration }} min</span>
              </q-item-label>
            </div>
          </q-item-section>

          <!-- Botões de ação -->
          <q-item-section side top>
            <!-- Botão Editar -->
            <q-btn
              dense
              flat
              round
              :style="{ backgroundColor: 'var(--system-color)' }"
              icon="edit"
              class="q-mr-sm"
              @click="$router.push(`/editarRotina/${routine.id}`)"
            />

            <!-- Botão Excluir -->
            <q-btn
              dense
              flat
              round
              color="negative"
              icon="delete"
              @click="confirmDelete(routine)"
            />
          </q-item-section>
        </q-item>
      </q-list>
    </div>

    <!-- Caso não tenha rotinas -->
    <div v-else class="text-grey q-mt-md">Nenhuma rotina cadastrada ainda.</div>
  </q-page>
</template>

<script>
import BeEspectroService from 'src/services/BeEspectroService'

export default {
  name: 'RoutinesListPage',
  data() {
    return {
      routines: [],
    }
  },
  created() {
    this.loadRoutines()
  },
  methods: {
    async loadRoutines() {
      try {
        const email = localStorage.getItem('email')
        const res = await BeEspectroService.GetAllRoutinesByUser(email)
        this.routines = res.data
      } catch (err) {
        console.error(err)
        this.$q.notify({
          type: 'warning',
          message: 'Falha ao carregar rotinas',
        })
      }
    },
    confirmDelete(routine) {
      this.$q
        .dialog({
          title: 'Confirmar Exclusão',
          message: `Deseja realmente excluir a rotina "${routine.title}"?`,
          cancel: true,
          persistent: true,
        })
        .onOk(() => {
          this.deleteRoutine(routine)
        })
    },
    async deleteRoutine(routine) {
      try {
        await BeEspectroService.DeleteRoutine(routine.id)
        this.routines = this.routines.filter((r) => r.id !== routine.id)
        this.$q.notify({
          type: 'positive',
          message: 'Rotina excluída com sucesso!',
        })
      } catch (err) {
        console.error(err)
        this.$q.notify({
          type: 'negative',
          message: 'Erro ao excluir rotina',
        })
      }
    },
  },
}
</script>
