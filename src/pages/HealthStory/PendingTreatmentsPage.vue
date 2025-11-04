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
      @click="$router.push('/health-history/treatments')"
    />

    <h5 class="text-bold q-mb-md">Tratamentos Pendentes</h5>

    <div v-if="treatments.length > 0">
      <q-card
        v-for="t in treatments"
        :key="t.healthTreatmentId"
        class="q-mb-lg bg-grey-2"
        style="border-radius: 8px; position: relative; overflow: visible"
      >
        <!-- Botão de arquivo -->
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
          <div class="text-body2 text-grey-8">Paciente: {{ t.patientEmail }}</div>
          <div class="text-body2 text-grey-8">Início: {{ formatDate(t.startDate) }}</div>
          <div v-if="t.endDate" class="text-body2 text-grey-8">
            Fim: {{ formatDate(t.endDate) }}
          </div>
          <div v-if="t.observations" class="text-body2 text-grey-8 q-mt-sm">
            <strong>Obs:</strong> {{ t.observations }}
          </div>
          <div class="text-orange text-bold q-mt-sm">⏳ Aguardando aprovação</div>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn
            dense
            flat
            color="green"
            icon="check"
            label="Aprovar"
            @click="approveTreatment(t.healthTreatmentId)"
          />
          <q-btn
            dense
            flat
            color="red"
            icon="close"
            label="Rejeitar"
            @click="rejectTreatment(t.healthTreatmentId)"
          />
          <q-btn
            dense
            flat
            :style="{ backgroundColor: 'var(--system-color)' }"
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

    <div v-else class="text-grey text-center q-mt-xl">Nenhum tratamento pendente encontrado.</div>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import HealthHistoryServices from 'src/services/HealthHistoryService'

const $q = useQuasar()
const treatments = ref([])
const token = localStorage.getItem('authToken')

onMounted(async () => {
  await loadPending()
})

async function loadPending() {
  try {
    const res = await HealthHistoryServices.GetPendingTreatments(token)
    treatments.value = res.data
  } catch {
    $q.notify({ type: 'negative', message: 'Erro ao buscar tratamentos pendentes' })
  }
}

async function approveTreatment(id) {
  try {
    await HealthHistoryServices.ApproveTreatment(id, token)
    $q.notify({ type: 'positive', message: 'Tratamento aprovado com sucesso!' })
    await loadPending()
  } catch {
    $q.notify({ type: 'negative', message: 'Erro ao aprovar tratamento' })
  }
}

async function rejectTreatment(id) {
  $q.dialog({
    title: 'Rejeitar Tratamento',
    message: 'Informe o motivo da rejeição:',
    prompt: { model: '', type: 'text', isValid: (val) => val.length > 0 },
    cancel: true,
    persistent: true,
  }).onOk(async (reason) => {
    try {
      await HealthHistoryServices.RejectTreatment(id, reason, token)
      $q.notify({ type: 'warning', message: 'Tratamento rejeitado!' })
      await loadPending()
    } catch {
      $q.notify({ type: 'negative', message: 'Erro ao rejeitar tratamento' })
    }
  })
}

async function deleteTreatment(id) {
  $q.dialog({
    title: 'Excluir',
    message: 'Deseja realmente excluir este tratamento?',
    cancel: true,
    persistent: true,
  }).onOk(async () => {
    try {
      await HealthHistoryServices.DeleteTreatment(id, token)
      treatments.value = treatments.value.filter((t) => t.healthTreatmentId !== id)
      $q.notify({ type: 'positive', message: 'Tratamento excluído com sucesso!' })
    } catch {
      $q.notify({ type: 'negative', message: 'Erro ao excluir tratamento' })
    }
  })
}

function openFile(file) {
  if (!file) return
  const cleanFile = file.replace(/^uploads[\\/]/, '')
  const baseUrl =
    window.location.hostname === 'beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net'
      ? 'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net'
      : window.location.origin
  window.open(`${baseUrl}/uploads/${cleanFile}`, '_blank')
}

function formatDate(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('pt-BR')
}
</script>

<style scoped>
.hidden {
  display: none;
}
</style>
