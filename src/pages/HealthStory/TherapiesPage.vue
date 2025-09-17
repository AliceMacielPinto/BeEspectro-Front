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

    <!-- Título e botões -->
    <div class="row items-center justify-between q-mb-md">
      <h5 class="text-primary text-bold">Terapias</h5>
      <div class="row q-gutter-sm">
        <!-- Adicionar -->
        <q-btn
          color="primary"
          label="Adicionar Terapia"
          no-caps
          unelevated
          class="q-px-md q-py-xs"
          style="border-radius: 8px"
          @click="$router.push('/health-history/new-therapy')"
        />
        <!-- Pendentes (só médicos) -->
        <q-btn
          v-if="isDoctor"
          color="primary"
          label="Pendentes de Aprovação"
          no-caps
          unelevated
          class="q-px-md q-py-xs"
          style="border-radius: 8px"
          @click="$router.push('/health-history/pending-therapies')"
        />
      </div>
    </div>

    <!-- Lista -->
    <div v-if="therapies.length > 0">
      <q-card
        v-for="t in therapies"
        :key="t.healthTherapyId"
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
          <div class="text-body2 text-grey-8">Médico: {{ t.doctor || 'Não informado' }}</div>
          <div class="text-body2 text-grey-8 q-mt-sm">
            <strong>Data:</strong> {{ formatDate(t.date) }}
          </div>
          <div v-if="t.location && t.location !== 'null'" class="text-body2 text-grey-8">
            <strong>Local:</strong> {{ t.location }}
          </div>
          <div
            v-if="t.observations && t.observations !== 'null'"
            class="text-body2 text-grey-8 q-mt-sm"
          >
            <strong>Observações:</strong> {{ t.observations }}
          </div>

          <!-- Status -->
          <div v-if="t.status === 'Aprovado'" class="text-green text-body2 q-mt-sm">
            ✅ Aprovado por {{ t.approvedBy }} em {{ formatDate(t.approvedAt) }}
          </div>
          <div v-else-if="t.status === 'Pendente'" class="text-orange text-body2 q-mt-sm">
            ⏳ Aguardando aprovação
          </div>
          <div v-else-if="t.status === 'Rejeitado'" class="text-red text-body2 q-mt-sm">
            ❌ Rejeitado
            <div v-if="isDoctor && t.rejectionReason" class="text-caption text-red-8">
              Motivo: {{ t.rejectionReason }}
            </div>
          </div>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn
            dense
            flat
            color="primary"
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
    <div v-else class="text-grey text-center q-mt-xl">Nenhuma terapia encontrada.</div>
  </q-page>
</template>

<script setup>
import HealthHistoryServices from 'src/services/HealthStoryService'
import { ref, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { jwtDecode } from 'jwt-decode'

const $q = useQuasar()
const therapies = ref([])
const isDoctor = ref(false)

const token = localStorage.getItem('authToken')
let userEmail = localStorage.getItem('email') || ''

if (token) {
  try {
    const decoded = jwtDecode(token)

    isDoctor.value =
      decoded.role === 'Doctor' ||
      decoded.role === 'Admin' ||
      decoded.TypeOfUser === '3' ||
      decoded.TypeOfUser === 3

    if (!userEmail) {
      userEmail = decoded.email || decoded.sub || decoded.unique_name || decoded.name || ''
      localStorage.setItem('email', userEmail)
    }
  } catch {
    isDoctor.value = false
  }
}

if (!userEmail) {
  console.warn(' ⚠ Nenhum e-mail encontrado, fallback para doctor@teste.com')
  userEmail = 'doctor@teste.com'
}

/*const apiBase =
  window.location.hostname ===
  'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net/api/HealthHistory/Therapies'
*/
onMounted(async () => {
  await loadTherapies()
})

async function loadTherapies() {
  try {
    const decoded = token ? jwtDecode(token) : {}
    const email = decoded.email || decoded.sub || decoded.unique_name || userEmail

    const res = await HealthHistoryServices.GetTherapiesByEmail(
      isDoctor.value ? userEmail : email,
      token,
    )

    therapies.value = isDoctor.value ? res.data : res.data.filter((t) => t.status === 'Aprovado')
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: `Erro ao carregar terapias: ${error.message}`,
    })
  }
}

const deleteTherapy = async (id) => {
  $q.dialog({
    title: 'Excluir',
    message: 'Deseja realmente excluir esta terapia?',
    cancel: true,
    persistent: true,
  }).onOk(async () => {
    try {
      await HealthHistoryServices.DeleteTherapy(id, token)
      therapies.value = therapies.value.filter((t) => t.healthTherapyId !== id)
      $q.notify({ type: 'positive', message: 'Terapia excluída com sucesso!' })
    } catch (error) {
      $q.notify({
        type: 'negative',
        message: `Erro ao excluir terapia: ${error.message}`,
      })
    }
  })
}

const openFile = (file) => {
  if (!file) return
  const cleanFile = file.replace(/^uploads[\\/]/, '')
  const baseUrl = 'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net'
  window.open(`${baseUrl}/uploads/${cleanFile}`, '_blank')
}

const formatDate = (dateStr) => {
  if (!dateStr || dateStr === 'null') return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString('pt-BR', { timeZone: 'UTC' })
}
</script>
