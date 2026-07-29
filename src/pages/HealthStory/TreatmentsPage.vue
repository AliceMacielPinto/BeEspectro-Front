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
      @click="$router.push('/historicoDeSaude')"
    />

    <!-- Título e botão -->
    <div class="row items-center justify-between q-mb-md">
      <h5 class="text-bold">Tratamentos</h5>
      <q-btn
        :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
        label="Adicionar Tratamento"
        no-caps
        unelevated
        class="q-px-md q-py-xs"
        style="border-radius: 8px"
        @click="$router.push('/health-history/new-treatment')"
      />
    </div>

    <!-- Campo de busca -->
    <q-input outlined dense v-model="search" placeholder="Buscar tratamento..." class="q-mb-lg">
      <template v-slot:append>
        <q-icon name="search" />
      </template>
    </q-input>

    <!-- Lista -->
    <div v-if="filteredTreatments.length > 0">
      <q-card
        v-for="t in filteredTreatments"
        :key="t.healthTreatmentId"
        class="q-mb-lg bg-grey-3"
        style="border-radius: 8px; position: relative; overflow: visible"
      >
        <!-- Botão Arquivo -->
        <q-btn
          v-if="t.file"
          label="ARQUIVO"
          text-color="black"
          dense
          unelevated
          class="bg-grey-3"
          style="
            position: absolute;
            top: -12px;
            left: 12px;
            border: 1px solid black;
            border-radius: 6px;
            z-index: 10;
          "
          @click="openFile(t.file)"
        />

        <q-card-section class="q-pt-lg">
          <div class="text-subtitle1 text-bold">{{ t.title }}</div>
          <div class="text-body2 text-grey-8 q-mt-sm">
            <strong>Início:</strong> {{ formatDate(t.startDate) }}
          </div>
          <div v-if="t.endDate && t.endDate !== 'null'" class="text-body2 text-grey-8">
            <strong>Fim:</strong> {{ formatDate(t.endDate) }}
          </div>
          <div
            v-if="t.observations && t.observations !== 'null'"
            class="text-body2 text-grey-8 q-mt-sm"
          >
            <strong>Observações:</strong> {{ t.observations }}
          </div>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn
            dense
            flat
            :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
            icon="edit"
            label="Editar"
            @click="$router.push(`/health-history/edit-treatment/${t.healthTreatmentId}`)"
          />
          <q-btn
            dense
            flat
            color="grey"
            icon="delete"
            label="Excluir"
            @click="deleteTreatment(t.healthTreatmentId)"
          />
        </q-card-actions>
      </q-card>
    </div>

    <!-- Nenhum -->
    <div v-else class="text-grey text-center q-mt-xl">Nenhum tratamento encontrado.</div>
  </q-page>
</template>

<script setup>
import HealthHistoryServices from 'src/services/HealthStoryService'
import { ref, onMounted, computed } from 'vue'
import { useQuasar } from 'quasar'

const $q = useQuasar()
const treatments = ref([])
const search = ref('')
const userEmail = localStorage.getItem('email') || ''

onMounted(async () => {
  await loadTreatments()
})

async function loadTreatments() {
  try {
    const res = await HealthHistoryServices.GetTreatmentsByEmail(userEmail)
    treatments.value = res.data
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: `Erro ao carregar tratamentos: ${error.message}`,
    })
  }
}

// 🔍 Computed para filtrar tratamentos
const filteredTreatments = computed(() => {
  if (!search.value) return treatments.value
  return treatments.value.filter(
    (t) =>
      t.title.toLowerCase().includes(search.value.toLowerCase()) ||
      (t.observations && t.observations.toLowerCase().includes(search.value.toLowerCase())),
  )
})

async function deleteTreatment(id) {
  $q.dialog({
    title: 'Excluir',
    message: 'Deseja realmente excluir este tratamento?',
    cancel: true,
    persistent: true,
  }).onOk(async () => {
    try {
      await HealthHistoryServices.DeleteTreatment(id)
      treatments.value = treatments.value.filter((t) => t.healthTreatmentId !== id)
      $q.notify({ type: 'positive', message: 'Tratamento excluído com sucesso!' })
    } catch {
      $q.notify({ type: 'negative', message: 'Erro ao excluir tratamento.' })
    }
  })
}

function openFile(file) {
  if (!file) return
  const cleanFile = file.replace(/^uploads[\\/]/, '')
  const baseUrl = 'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net'
  window.open(`${baseUrl}/uploads/${cleanFile}`, '_blank')
}

function formatDate(dateStr) {
  if (!dateStr || dateStr === 'null') return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString('pt-BR', { timeZone: 'UTC' })
}
</script>
