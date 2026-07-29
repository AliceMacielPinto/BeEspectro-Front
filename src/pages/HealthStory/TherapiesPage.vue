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
      <h5 class="text-bold">Terapias</h5>
      <q-btn
        :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
        label="Adicionar Terapia"
        no-caps
        unelevated
        class="q-px-md q-py-xs"
        style="border-radius: 8px"
        @click="$router.push('/health-history/new-therapy')"
      />
    </div>

    <!-- Campo de busca -->
    <q-input outlined dense v-model="search" placeholder="Buscar terapia..." class="q-mb-lg">
      <template v-slot:append>
        <q-icon name="search" />
      </template>
    </q-input>

    <!-- Lista -->
    <div v-if="filteredTherapies.length > 0">
      <q-card
        v-for="t in filteredTherapies"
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
        </q-card-section>

        <q-card-actions align="right">
          <q-btn
            dense
            flat
            :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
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
import { ref, onMounted, computed } from 'vue'
import { useQuasar } from 'quasar'

const $q = useQuasar()
const therapies = ref([])
const search = ref('')
const userEmail = localStorage.getItem('email') || ''

onMounted(async () => {
  await loadTherapies()
})

async function loadTherapies() {
  try {
    const res = await HealthHistoryServices.GetTherapiesByEmail(userEmail)
    therapies.value = res.data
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
      await HealthHistoryServices.DeleteTherapy(id)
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

// Filtro para busca
const filteredTherapies = computed(() => {
  if (!search.value) return therapies.value
  return therapies.value.filter(
    (t) =>
      t.title?.toLowerCase().includes(search.value.toLowerCase()) ||
      t.observations?.toLowerCase().includes(search.value.toLowerCase()),
  )
})
</script>
