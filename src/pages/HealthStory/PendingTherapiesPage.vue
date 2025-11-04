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
      @click="$router.push('/health-history/therapies')"
    />

    <!-- Título -->
    <h5 class="text-bold q-mb-md">Terapias Pendentes</h5>

    <!-- Lista -->
    <div v-if="therapies.length > 0">
      <q-card
        v-for="t in therapies"
        :key="t.healthTherapyId"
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
          <div class="text-body2 text-grey-8">Data: {{ formatDate(t.date) }}</div>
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
            @click="approveTherapy(t.healthTherapyId)"
          />
          <q-btn
            dense
            flat
            color="red"
            icon="close"
            label="Rejeitar"
            @click="rejectTherapy(t.healthTherapyId)"
          />
          <q-btn
            dense
            flat
            :style="{ backgroundColor: 'var(--system-color)' }"
            icon="edit"
            label="Editar"
            @click="$router.push(`/health-history/edit-therapy/${t.healthTherapyId}`)"
          />
          <q-btn
            dense
            flat
            color="grey"
            icon="delete"
            label="Excluir"
            @click="deleteTherapy(t.healthTherapyId)"
          />
        </q-card-actions>
      </q-card>
    </div>

    <!-- Nenhum -->
    <div v-else class="text-grey text-center q-mt-xl">Nenhuma terapia pendente encontrada.</div>
  </q-page>
</template>

<script setup>
import HealthHistoryServices from 'src/services/HealthStoryService'

import { ref, onMounted } from 'vue'
import { useQuasar } from 'quasar'

const $q = useQuasar()
const therapies = ref([])
const token = localStorage.getItem('authToken')

// Base da API
/*const apiBase =
  window.location.hostname ===
  'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net/api/HealthHistory/Therapies'
*/
// Carregar ao abrir a página
onMounted(async () => {
  await loadPending()
})

// Buscar terapias pendentes
async function loadPending() {
  try {
    const res = await HealthHistoryServices.GetPendingTherapies(token)
    therapies.value = res.data
  } catch (err) {
    console.error(err)
    $q.notify({ type: 'negative', message: 'Erro ao buscar pendências' })
  }
}

// Aprovar
async function approveTherapy(id) {
  try {
    await HealthHistoryServices.ApproveTherapy(id, token)
    $q.notify({ type: 'positive', message: 'Terapia aprovada com sucesso!' })
    await loadPending()
  } catch {
    $q.notify({ type: 'negative', message: 'Erro ao aprovar' })
  }
}

// Rejeitar com motivo
async function rejectTherapy(id) {
  $q.dialog({
    title: 'Rejeitar Terapia',
    message: 'Informe o motivo da rejeição:',
    prompt: {
      model: '',
      type: 'text',
      isValid: (val) => val.length > 0,
    },
    cancel: true,
    persistent: true,
  }).onOk(async (reason) => {
    try {
      await HealthHistoryServices.RejectTherapy(id, reason, token)
      $q.notify({ type: 'warning', message: 'Terapia rejeitada!' })
      await loadPending()
    } catch {
      $q.notify({ type: 'negative', message: 'Erro ao rejeitar' })
    }
  })
}

// Excluir

async function deleteTherapy(id) {
  $q.dialog({
    title: 'Excluir',
    message: 'Deseja realmente excluir esta terapia?',
    cancel: true,
    persistent: true,
  }).onOk(async () => {
    try {
      await HealthHistoryServices.DeleteTherapy(id, token)
      therapies.value = therapies.value.filter((t) => t.healthTherapyId !== id)
      $q.notify({ type: 'positive', message: 'Excluído com sucesso!' })
    } catch {
      $q.notify({ type: 'negative', message: 'Erro ao excluir' })
    }
  })
}

// Abrir arquivo
const openFile = (file) => {
  if (!file) return
  const cleanFile = file.replace(/^uploads[\\/]/, '')

  const baseUrl =
    window.location.hostname ===
    'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net'

  window.open(`${baseUrl}/uploads/${cleanFile}`, '_blank')
}

// Formatar data
const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString('pt-BR')
}
</script>
