<template>
  <q-page padding>
    <!-- Voltar -->
    <q-btn
      flat
      dense
      color="black"
      icon="arrow_back"
      label="Voltar"
      no-caps
      class="q-mb-md"
      @click="$router.push({ name: 'pre-intro' })"
    />

    <h6 class="text-primary text-bold q-mb-md">Histórico de Pré-Diagnóstico</h6>

    <q-card flat bordered class="q-pa-md">
      <q-table
        flat
        bordered
        :rows="rows"
        :columns="columns"
        row-key="id"
        :loading="loading"
        no-data-label="Nenhum teste encontrado."
      >
        <template #body-cell-actions="props">
          <q-td :props="props" align="right">
            <q-btn
              dense
              flat
              round
              icon="visibility"
              color="primary"
              @click="openResult(props.row.id)"
              :aria-label="`Ver resultado ${props.row.id}`"
            />
            <q-btn
              dense
              flat
              round
              icon="delete"
              color="negative"
              @click="confirmDelete(props.row.id)"
              :aria-label="`Excluir resultado ${props.row.id}`"
            />
          </q-td>
        </template>
      </q-table>
    </q-card>

    <!-- Confirmação de exclusão -->
    <q-dialog v-model="confirmDialog.show">
      <q-card style="max-width: 350px">
        <q-card-section class="text-center">
          <q-icon name="warning" color="orange" size="36px" />
          <div class="text-subtitle1 q-mt-sm">Excluir registro?</div>
          <div class="text-body2 q-mt-xs">Esta ação não poderá ser desfeita.</div>
        </q-card-section>
        <q-card-actions align="center">
          <q-btn flat no-caps label="Cancelar" v-close-popup />
          <q-btn color="negative" no-caps label="Excluir" @click="deleteItem" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <div v-if="errorMsg" class="text-negative q-mt-md">{{ errorMsg }}</div>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import PreDiagnosisService from 'src/services/PreDiagnosisService'

const router = useRouter()
const $q = useQuasar()

const rows = ref([])
const loading = ref(false)
const errorMsg = ref('')
const confirmDialog = ref({ show: false, id: null })

const columns = [
  {
    name: 'createdAt',
    label: 'Data',
    field: 'createdAt',
    align: 'left',
    format: (v) => new Date(v).toLocaleString(),
  },
  { name: 'scoreYes', label: 'Pontuação', field: 'scoreYes', align: 'left' },
  { name: 'totalAnswered', label: 'Total', field: 'totalAnswered', align: 'left' },
  {
    name: 'guidance',
    label: 'Resumo',
    field: 'guidance',
    align: 'left',
    format: (v) => (v ? v.slice(0, 60) + (v.length > 60 ? '...' : '') : '-'),
  },
  { name: 'actions', label: '', field: 'actions', align: 'right' },
]

onMounted(loadHistory)

async function loadHistory() {
  loading.value = true
  errorMsg.value = ''
  try {
    const userEmail = localStorage.getItem('userEmail') || null
    const { data } = await PreDiagnosisService.GetMySubmissions(userEmail)
    rows.value = data || []
  } catch (e) {
    errorMsg.value = e?.response?.data || 'Erro ao carregar histórico.'
    $q.notify({ type: 'negative', message: errorMsg.value })
  } finally {
    loading.value = false
  }
}

function openResult(id) {
  router.push({ name: 'pre-result', params: { id } })
}

function confirmDelete(id) {
  confirmDialog.value = { show: true, id }
}

async function deleteItem() {
  const id = confirmDialog.value.id
  confirmDialog.value.show = false
  if (!id) return

  try {
    const userEmail = localStorage.getItem('userEmail') || null
    await PreDiagnosisService.DeleteMySubmission(id, userEmail)
    $q.notify({ type: 'positive', message: 'Registro excluído com sucesso.' })
    rows.value = rows.value.filter((r) => r.id !== id)
  } catch (e) {
    const msg = e?.response?.data || 'Erro ao excluir registro.'
    $q.notify({ type: 'negative', message: msg })
  }
}
</script>
