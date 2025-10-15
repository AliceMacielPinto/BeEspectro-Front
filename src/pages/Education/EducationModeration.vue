<template>
  <q-page padding>
    <!--
�
�
 Botão Voltar -->
    <q-btn
      flat
      dense
      color="black"
      icon="arrow_back"
      label="Voltar"
      no-caps
      class="q-mb-md"
      @click="router.push('/education/menu')"
    />

    <!--
�
�
 Cabeçalho -->
    <div class="row items-center justify-between q-mb-md header-container">
      <h5 class="text-primary text-bold">MODERAÇÃO DE CONTEÚDOS</h5>

      <!--
�
�
 Filtros -->
      <div class="filters-container">
        <q-input
          v-model="search"
          outlined
          dense
          debounce="300"
          placeholder="Buscar conteúdo..."
          class="search-input"
        >
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>

        <q-btn-toggle
          v-model="tab"
          toggle-color="primary"
          rounded
          unelevated
          class="filter-toggle"
          :options="[
            { label: 'Pendentes', value: 'pending' },
            { label: 'Exclusões', value: 'delete' },
            { label: 'Aprovados', value: 'approved' },
            { label: 'Rejeitados', value: 'rejected' },
          ]"
        />
      </div>
    </div>

    <!--
�
�
 Pendentes -->
    <div v-if="tab === 'pending'">
      <ModerationList
        :contents="filteredPending"
        label-approve="Aprovar"
        label-reject="Rejeitar"
        @approve="approve"
        @reject="openRejectDialog"
        @view="openAttachment"
      />
    </div>

    <!--
�
�
 Exclusões -->
    <div v-else-if="tab === 'delete'">
      <ModerationList
        :contents="filteredDelete"
        label-approve="Confirmar Exclusão"
        label-reject="Cancelar Exclusão"
        @approve="confirmDelete"
        @reject="openRejectDialog"
        @view="openAttachment"
      />
    </div>

    <!--
�
�
 Aprovados -->
    <div v-else-if="tab === 'approved'">
      <ModerationList :contents="filteredApproved" mode="approved" @view="openAttachment" />
    </div>

    <!--
�
�
 Rejeitados -->
    <div v-else>
      <ModerationList :contents="filteredRejected" mode="rejected" @view="openAttachment" />
    </div>

    <!--
❌
 Modal de Rejeição -->
    <q-dialog v-model="rejectDialog.open">
      <q-card style="min-width: 350px; border-radius: 12px">
        <q-card-section>
          <div class="text-h6 text-primary">Motivo da Rejeição</div>
        </q-card-section>
        <q-card-section>
          <q-input
            v-model="rejectDialog.reason"
            type="textarea"
            outlined
            dense
            placeholder="Descreva o motivo..."
          />
        </q-card-section>
        <q-card-actions align="right">
          <q-btn flat label="Cancelar" color="grey" v-close-popup />
          <q-btn color="red" label="Rejeitar" @click="confirmReject" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import EducationService from 'src/services/EducationService'
import ModerationList from 'src/components/ModerationList.vue'

const router = useRouter()
const $q = useQuasar()

const tab = ref('pending')
const pending = ref([])
const deletePendings = ref([])
const approved = ref([])
const rejected = ref([])
const search = ref('')

const rejectDialog = ref({ open: false, id: null, reason: '' })

// �� Carrega todos os conteúdos (agora com exclusões pendentes)
const loadContents = async () => {
  try {
    const [pend, del, appr, rej] = await Promise.all([
      EducationService.GetPendingEducations(),
      EducationService.GetDeletionPendingEducations(), // ✅ Novo endpoint
      EducationService.GetApprovedEducations(),
      EducationService.GetRejectedEducations(),
    ])

    pending.value = (pend.data || []).filter((c) => c.status === 'Pendente')
    deletePendings.value = del.data || [] // ✅ Agora vem direto do backend
    approved.value = appr.data || []
    rejected.value = rej.data || []

    console.log('📥 Pendentes:', pending.value.length)
    console.log('📥 Exclusões:', deletePendings.value.length)
    console.log('📥 Aprovados:', approved.value.length)
    console.log('📥 Rejeitados:', rejected.value.length)
  } catch (err) {
    console.error('Erro ao carregar conteúdos:', err)
    $q.notify({ type: 'negative', message: 'Erro ao carregar conteúdos' })
  }
}

//  Visualizar anexo
const openAttachment = (c) => {
  if (c.url) {
    window.open(c.url, '_blank')
  } else if (c.filePath) {
    const cleanFile = c.filePath.replace(/^uploads[\\/]/, '')
    const baseUrl =
      window.location.hostname === 'localhost'
        ? 'https://localhost:7238'
        : 'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net'
    window.open(`${baseUrl}/uploads/${cleanFile}`, '_blank')
  } else if (c.imageFile) {
    window.open(c.imageFile, '_blank')
  }
}

//  Aprovar conteúdo
const approve = async (id) => {
  try {
    const moderator = localStorage.getItem('email') || 'moderador@teste.com'
    await EducationService.ApproveEducation(id, moderator)
    $q.notify({ type: 'positive', message: 'Conteúdo aprovado!' })
    await loadContents()
  } catch (err) {
    console.error(err)
    $q.notify({ type: 'negative', message: 'Erro ao aprovar conteúdo.' })
  }
}

//  Confirmar exclusão definitiva
const confirmDelete = async (id) => {
  try {
    await EducationService.DeleteEducation(id)
    $q.notify({ type: 'positive', message: 'Exclusão confirmada e conteúdo removido.' })
    await loadContents()
  } catch (err) {
    console.error(err)
    $q.notify({ type: 'negative', message: 'Erro ao excluir conteúdo.' })
  }
}

//  Rejeição
const openRejectDialog = (id) => {
  rejectDialog.value = { open: true, id, reason: '' }
}

const confirmReject = async () => {
  try {
    const moderator = localStorage.getItem('email') || 'moderador@teste.com'
    await EducationService.RejectEducation(rejectDialog.value.id, {
      moderator,
      reason: rejectDialog.value.reason,
    })
    $q.notify({ type: 'warning', message: 'Conteúdo rejeitado!' })
    await loadContents()
  } catch (err) {
    console.error(err)
    $q.notify({ type: 'negative', message: 'Erro ao rejeitar conteúdo.' })
  }
}

//  Busca
const filterList = (list) => {
  if (!search.value) return list
  const q = search.value.toLowerCase()
  return list.filter(
    (c) =>
      c.title?.toLowerCase().includes(q) ||
      c.description?.toLowerCase().includes(q) ||
      c.author?.toLowerCase().includes(q),
  )
}

//  Filtros dinâmicos
const filteredPending = computed(() => filterList(pending.value))
const filteredDelete = computed(() => filterList(deletePendings.value))
const filteredApproved = computed(() => filterList(approved.value))
const filteredRejected = computed(() => filterList(rejected.value))

onMounted(() => loadContents())
</script>

<style scoped>
.header-container {
  flex-wrap: wrap;
}

.filters-container {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: nowrap;
}

.search-input {
  flex: 1;
}

.filter-toggle {
  flex-shrink: 0;
}
</style>
