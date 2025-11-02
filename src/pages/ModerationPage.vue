<template>
  <q-page padding>
    <!-- Botão Voltar -->
    <div class="row items-center q-mb-md">
      <q-btn
        flat
        dense
        color="black"
        icon="arrow_back"
        label="Voltar"
        no-caps
        @click="$router.back()"
      />
    </div>

    <div class="mod-container">
      <!-- Cabeçalho -->
      <h5 class="text-primary text-bold title-header">MODERAÇÃO DE CONTEÚDOS</h5>

      <!--
�
�
 Filtros -->
      <div class="filters-row q-mb-lg">
        <!-- Tipo -->
        <q-select
          v-model="typeFilter"
          :options="typeOptions"
          outlined
          dense
          emit-value
          map-options
          label="Tipo"
          class="filter-item"
        />

        <!-- Busca -->
        <q-input
          v-model="search"
          outlined
          dense
          debounce="300"
          placeholder="Buscar conteúdo..."
          class="filter-item search-input"
        >
          <template #append><q-icon name="search" /></template>
        </q-input>

        <!-- Status -->
        <q-btn-toggle
          v-model="tab"
          toggle-color="primary"
          rounded
          unelevated
          dense
          no-caps
          :options="statusOptions"
          class="filter-item status-toggle"
        />
      </div>

      <!--
�
�
 Listagens -->
      <div class="list-wrap">
        <!-- PENDENTES -->
        <div v-if="tab === 'pending'">
          <!--
�
�
 Também mostramos denúncias aqui -->
          <div v-if="filteredReported.length">
            <ModerationList
              :contents="filteredReported"
              mode="reported"
              label-approve="Remover"
              label-reject="Manter"
              @approve="onRemoveReported"
              @reject="onKeepReported"
              @view="openAttachment"
            />
            <q-separator spaced class="q-my-lg" />
          </div>

          <!--
✅
 Pendentes “normais” -->
          <ModerationList
            :contents="filteredPending"
            label-approve="Aprovar"
            label-reject="Rejeitar"
            @approve="onApprove"
            @reject="onOpenReject"
            @view="openAttachment"
          />
        </div>

        <!-- Exclusões -->
        <div v-else-if="tab === 'delete'">
          <!--  Exclusão pendente (Educação) — com ações -->
          <div v-if="filteredDelete.length">
            <ModerationList
              :contents="filteredDelete"
              label-approve="Confirmar Exclusão"
              label-reject="Cancelar"
              @approve="onConfirmDelete"
              @reject="onOpenReject"
              @view="openAttachment"
            />
          </div>

          <!--
�
�
 Removidos por moderação (Fórum) —
somente leitura -->
          <div v-if="filteredRemoved.length">
            <q-separator spaced class="q-my-lg" />
            <ModerationList :contents="filteredRemoved" mode="rejected" @view="openAttachment" />
          </div>

          <!-- Nenhum conteúdo -->
          <div
            v-if="!filteredDelete.length && !filteredRemoved.length"
            class="text-center text-grey q-mt-xl"
          >
            Nenhum conteúdo encontrado.
          </div>
        </div>

        <!-- Aprovados -->
        <div v-else-if="tab === 'approved'">
          <ModerationList :contents="filteredApproved" mode="approved" @view="openAttachment" />
        </div>

        <!-- Rejeitados -->
        <div v-else-if="tab === 'rejected'">
          <ModerationList :contents="filteredRejected" mode="rejected" @view="openAttachment" />
        </div>

        <!-- Denunciados (aba dedicada) -->
        <div v-else>
          <ModerationList
            :contents="filteredReported"
            mode="reported"
            label-approve="Remover"
            label-reject="Manter"
            @approve="onRemoveReported"
            @reject="onKeepReported"
            @view="openAttachment"
          />
        </div>
      </div>
    </div>

    <!-- Dialog Rejeição (motivo/observação) -->
    <q-dialog v-model="rejectDialog.open">
      <q-card style="min-width: 350px; border-radius: 12px">
        <q-card-section>
          <div class="text-h6 text-primary">Motivo / Observação</div>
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
        <q-card-actions align="right" class="q-gutter-sm q-pt-sm">
          <q-btn flat label="Cancelar" color="grey-7" class="text-bold" no-caps v-close-popup />
          <q-btn
            :label="rejectDialog.confirmLabel"
            @click="onConfirmReject"
            v-close-popup
            color="primary"
            unelevated
            rounded
            no-caps
            class="text-bold"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useQuasar } from 'quasar'
import { useRouter } from 'vue-router'
import ModerationService from 'src/services/ModerationService'
import ModerationList from 'src/components/ModerationList.vue'

const $q = useQuasar()
const router = useRouter()

const tab = ref('pending')
const typeFilter = ref('all')
const typeOptions = [
  { label: 'Todos', value: 'all' },
  { label: 'Blog', value: 'blog' },
  { label: 'Educação', value: 'education' },
  { label: 'Fórum', value: 'forum' },
]
const statusOptions = [
  { label: 'Pendentes', value: 'pending' },
  { label: 'Exclusões', value: 'delete' },
  { label: 'Aprovados', value: 'approved' },
  { label: 'Rejeitados', value: 'rejected' },
  { label: 'Denunciados', value: 'reported' },
]

const search = ref('')
const pending = ref([])
const approved = ref([])
const rejected = ref([])
const reported = ref([])
const removed = ref([]) // ✅ Fórum: removidos por moderação (histórico)

const rejectDialog = ref({
  open: false,
  item: null,
  reason: '',
  mode: 'reject',
  confirmLabel: 'Rejeitar',
})

const reload = async () => {
  try {
    const type = typeFilter.value === 'all' ? undefined : typeFilter.value
    const [pend, appr, rej, rep, del] = await Promise.all([
      ModerationService.list.pending({ type }),
      ModerationService.list.approved({ type }),
      ModerationService.list.rejected({ type }),
      ModerationService.list.reported({ type }),
      ModerationService.list.deleted({ type }), // ✅ removidos (fórum)
    ])
    pending.value = pend.filter((x) => x.status !== 'ExclusãoPendente')
    approved.value = appr
    rejected.value = rej
    reported.value = rep
    removed.value = del || []
  } catch (err) {
    console.error(err)
    $q.notify({ type: 'negative', message: 'Erro ao carregar moderação' })
  }
}

const deletePendings = computed(() =>
  typeFilter.value === 'blog' ? [] : pending.value.filter((x) => x.status === 'ExclusãoPendente'),
)
const purePending = computed(() => pending.value.filter((x) => x.status !== 'ExclusãoPendente'))

const filter = (list) => {
  if (!search.value) return list
  const q = search.value.toLowerCase()
  return list.filter(
    (c) =>
      (c.title || '').toLowerCase().includes(q) ||
      (c.description || '').toLowerCase().includes(q) ||
      (c.author || '').toLowerCase().includes(q) ||
      (c.reporter || '').toLowerCase().includes(q) ||
      (c.reportReason || '').toLowerCase().includes(q),
  )
}

const filteredPending = computed(() => filter(purePending.value))
const filteredDelete = computed(() => filter(deletePendings.value))
const filteredApproved = computed(() => filter(approved.value))
const filteredRejected = computed(() => filter(rejected.value))
const filteredReported = computed(() => filter(reported.value))
const filteredRemoved = computed(() => filter(removed.value)) // ✅

onMounted(reload)
watch([typeFilter], reload)

const onApprove = async (id) => {
  try {
    const item = [...purePending.value, ...deletePendings.value].find((x) => x.id === id)
    const moderator = localStorage.getItem('email') || 'moderador@teste.com'
    await ModerationService.actions.approve(item, moderator)
    $q.notify({ type: 'positive', message: 'Aprovado com sucesso!' })
    await reload()
  } catch (err) {
    console.error(err)
    $q.notify({ type: 'negative', message: 'Erro ao aprovar' })
  }
}

const onConfirmDelete = async (id) => {
  try {
    const item = deletePendings.value.find((x) => x.id === id)
    await ModerationService.actions.confirmDeletion(item)
    $q.notify({ type: 'positive', message: 'Exclusão confirmada.' })
    await reload()
  } catch (err) {
    console.error(err)
    $q.notify({ type: 'negative', message: 'Erro ao excluir' })
  }
}

/* ======= Rejeição padrão (pendentes/exclusões)
======= */
const onOpenReject = (id) => {
  const list = [
    ...purePending.value,
    ...deletePendings.value,
    ...filteredApproved.value,
    ...filteredRejected.value,
    ...filteredReported.value,
    ...filteredRemoved.value,
  ]
  const item = list.find((x) => x.id === id) || null
  rejectDialog.value = { open: true, item, reason: '', mode: 'reject', confirmLabel: 'Rejeitar' }
}

const onConfirmReject = async () => {
  try {
    const moderator = localStorage.getItem('email') || 'moderador@teste.com'
    if (rejectDialog.value.mode === 'reported.keep') {
      await ModerationService.actions.resolveReport(
        rejectDialog.value.item,
        'keep',
        moderator,
        rejectDialog.value.reason,
      )
      $q.notify({ type: 'info', message: 'Denúncia encerrada. Conteúdo mantido.' })
      await reload()
      return
    }
    await ModerationService.actions.reject(
      rejectDialog.value.item,
      rejectDialog.value.reason,
      moderator,
    )
    $q.notify({ type: 'warning', message: 'Rejeitado!' })
    await reload()
  } catch (err) {
    console.error(err)
    $q.notify({ type: 'negative', message: 'Erro na operação' })
  }
}

/* ======= Denunciados ======= */
const onRemoveReported = async (id) => {
  try {
    const item = reported.value.find((x) => x.id === id)
    const moderator = localStorage.getItem('email') || 'moderador@teste.com'
    await ModerationService.actions.resolveReport(item, 'remove', moderator)
    $q.notify({ type: 'positive', message: 'Conteúdo removido e denúncia resolvida.' })
    await reload()
  } catch (err) {
    console.error(err)
    $q.notify({ type: 'negative', message: 'Erro ao remover conteúdo' })
  }
}

const onKeepReported = (id) => {
  const item = reported.value.find((x) => x.id === id)
  rejectDialog.value = {
    open: true,
    item,
    reason: '',
    mode: 'reported.keep',
    confirmLabel: 'Manter conteúdo',
  }
}

/* ======= Visualização (inclui Fórum) ======= */
const openAttachment = (c) => {
  // Fórum: abrir tópico pelo nome da rota
  if (c.type === 'forum' && c.threadId) {
    const resolved = router.resolve({
      name: 'forum-thread',
      params: { threadId: Number(c.threadId) },
      query: { title: c.threadTitle || c.title || 'Tópico' },
    })
    window.open(resolved.href, '_blank')
    return
  }

  // Demais tipos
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
</script>

<style scoped>
.mod-container {
  width: 100%;
  max-width: none;
  margin: 0;
  padding: 0 24px;
}

/* Cabeçalho */
.title-header {
  font-size: 1.4rem;
  letter-spacing: 0.5px;
  margin-bottom: 16px;
}

/* Linha de filtros */
.filters-row {
  display: grid;
  grid-template-columns: 220px minmax(300px, 1fr) auto;
  gap: 12px;
  align-items: center;
}
@media (max-width: 900px) {
  .filters-row {
    grid-template-columns: 1fr;
  }
}

/*
�
�
 Espaço entre busca e cards */
.list-wrap {
  margin-top: 40px;
}

.filter-item {
  min-width: 0;
}
.search-input {
  width: 100%;
}

.status-toggle :deep(.q-btn) {
  padding: 6px 10px;
}

/* Cards ocupam toda a largura */
:deep(.cards-container) {
  width: 100%;
  max-width: none !important;
  padding: 0 !important;
}

.q-page {
  padding-bottom: 40px;
}
</style>
