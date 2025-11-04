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
      @click="router.push('/home')"
    />

    <!-- Título e botões -->
    <div class="row items-center justify-between q-mb-md header-container">
      <h5 class="text-bold">ATIVIDADES</h5>
      <div class="row q-gutter-sm header-buttons">
        <q-btn
          :style="{ backgroundColor: 'var(--system-color)' }"
          label="Adicionar Atividade"
          no-caps
          unelevated
          class="q-px-md q-py-xs"
          style="border-radius: 8px"
          @click="router.push('/activities/form')"
        />
        <q-btn
          :style="{ backgroundColor: 'var(--system-color)' }"
          label="Ver Calendário"
          no-caps
          unelevated
          class="q-px-md q-py-xs"
          style="border-radius: 8px"
          @click="router.push('/calendario')"
        />
      </div>
    </div>

    <!-- Barra de progresso -->
    <div v-if="progress" class="q-mb-lg">
      <div class="row items-center justify-between q-mb-sm">
        <span class="text-body2 text-grey-8"> Progresso: {{ progress.percentage }}% </span>
        <span class="text-body2 text-primary">
          {{ progress.completedActivities }}/{{ progress.totalActivities }} concluídas
        </span>
      </div>
      <q-linear-progress
        :value="progress.percentage / 100"
        :style="{ backgroundColor: 'var(--system-color)' }"
        rounded
        size="20px"
      />
    </div>

    <!-- Filtros -->
    <div class="filters-container q-mb-md">
      <!-- Campo de busca -->
      <q-input
        v-model="search"
        outlined
        dense
        debounce="300"
        placeholder="Buscar atividade..."
        class="search-input"
      >
        <template v-slot:append>
          <q-icon name="search" />
        </template>
      </q-input>

      <!-- Filtro de status -->
      <q-btn-toggle
        v-model="statusFilter"
        toggle-color="primary"
        rounded
        unelevated
        class="filter-toggle"
        :options="[
          { label: 'Todas', value: 'all' },
          { label: 'Pendentes', value: 'pending' },
          { label: 'Concluídas', value: 'completed' },
        ]"
      />
    </div>

    <!-- Lista de cards -->
    <div>
      <ActivityCard
        v-for="a in filteredActivities"
        :key="a.activityId"
        :activity="a"
        @edit="editActivity"
        @delete="confirmDelete"
        @updated="loadActivities"
        class="custom-card"
      />
    </div>

    <!-- Nenhuma atividade -->
    <div v-if="filteredActivities.length === 0" class="text-center text-grey q-mt-xl">
      Nenhuma atividade encontrada.
    </div>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { useRouter } from 'vue-router'
import ActivityService from 'src/services/ActivityServices'
import ActivityCard from 'src/components/ActivityCard.vue'

const $q = useQuasar()
const router = useRouter()

const activities = ref([])
const progress = ref(null)
const search = ref('')
const statusFilter = ref('all')
const userEmail = localStorage.getItem('email') || 'joaquina@teste.com'

// carregar atividades
const loadActivities = async () => {
  try {
    const response = await ActivityService.GetActivitiesByUser(userEmail)
    activities.value = response.data

    const prog = await ActivityService.GetProgressByUser(userEmail)
    progress.value = prog.data
  } catch (err) {
    console.error(err)
    $q.notify({ type: 'negative', message: 'Erro ao carregar atividades' })
  }
}

// filtro combinado (status + busca)
const filteredActivities = computed(() => {
  let list = activities.value

  if (statusFilter.value === 'pending') {
    list = list.filter((a) => !a.isCompleted)
  } else if (statusFilter.value === 'completed') {
    list = list.filter((a) => a.isCompleted)
  }

  if (search.value) {
    const query = search.value.toLowerCase()
    list = list.filter(
      (a) =>
        a.name?.toLowerCase().includes(query) ||
        a.observations?.toLowerCase().includes(query) ||
        a.professional?.toLowerCase().includes(query),
    )
  }

  return list
})

// editar
const editActivity = (activity) => {
  router.push(`/activities/form/${activity.activityId}`)
}

// excluir
const confirmDelete = (id) => {
  $q.dialog({
    title: 'Confirmação',
    message: 'Tem certeza que deseja excluir esta atividade?',
    cancel: true,
    persistent: true,
  }).onOk(() => {
    deleteActivity(id)
  })
}

const deleteActivity = async (id) => {
  try {
    await ActivityService.DeleteActivity(id)
    $q.notify({ type: 'positive', message: 'Atividade removida com sucesso' })
    loadActivities()
  } catch (err) {
    console.error(err)
    $q.notify({ type: 'negative', message: 'Erro ao remover atividade' })
  }
}

onMounted(() => {
  loadActivities()
})
</script>

<style scoped>
.custom-card {
  margin-bottom: 12px;
}

.custom-card .q-card__section {
  padding: 12px !important;
}

/* Ajuste dos filtros */
.filters-container {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: nowrap; /* desktop mantém em linha */
}

.search-input {
  flex: 1; /* ocupa todo o espaço disponível */
}

.filter-toggle {
  flex-shrink: 0;
}

/* Header responsivo */
.header-container {
  flex-wrap: wrap;
}

.header-buttons {
  flex-shrink: 0;
}

/* Mobile */
@media (max-width: 600px) {
  .filters-container {
    flex-direction: column;
    align-items: stretch;
  }
  .search-input,
  .filter-toggle {
    width: 100%;
  }

  .header-container {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
  }
  .header-buttons {
    justify-content: flex-end;
  }
}
</style>
