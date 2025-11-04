<template>
  <q-page padding class="threads-page">
    <!-- L1: Voltar -->
    <div class="row items-center q-mb-sm">
      <q-btn
        flat
        dense
        color="black"
        icon="arrow_back"
        label="Voltar"
        no-caps
        @click="$router.push({ name: 'forum-menu' })"
      />
    </div>

    <!-- L2: Título (esq) | Busca + Novo tópico (dir) -->
    <div class="row items-center q-mb-md header-row card-head">
      <div class="text-h6 text-primary text-bold">{{ categoryTitle }}</div>
      <q-space />
      <div class="row items-center q-gutter-sm header-actions">
        <q-input
          v-model="search"
          dense
          outlined
          class="search-input"
          debounce="300"
          placeholder="Buscar tópico..."
          @update:model-value="fetchThreads(1)"
        >
          <template #append><q-icon name="search" /></template>
        </q-input>
        <q-btn
          :style="{ backgroundColor: 'var(--system-color)' }"
          unelevated
          no-caps
          icon="add"
          label="Novo tópico"
          class="pill-btn"
          @click="showCreate = true"
        />
      </div>
    </div>

    <!-- Lista de tópicos -->
    <div class="column q-gutter-sm">
      <q-card
        v-for="t in threads"
        :key="t.id"
        class="thread-card"
        flat
        bordered
        clickable
        @click="$router.push({ name: 'forum-thread', params: { threadId: t.id } })"
      >
        <q-card-section class="row items-start card-row">
          <q-avatar size="40px" color="blue-2" text-color="blue-10" class="q-mr-md">
            {{ t.authorEmail?.charAt(0).toUpperCase() }}
          </q-avatar>

          <div class="col">
            <div class="row items-center card-title-row">
              <div class="text-body1 text-weight-medium ellipsis">{{ t.title }}</div>
              <q-space />
              <q-chip
                dense
                outline
                :style="{ backgroundColor: 'var(--system-color)' }"
                text-color="primary"
                class="q-ml-sm view-chip"
              >
                <q-icon name="visibility" size="16px" class="q-mr-xs" /> {{ t.views || 0 }}
              </q-chip>
            </div>

            <div class="text-caption text-grey-7 q-mt-xs">
              {{ t.authorEmail }} • {{ formatDate(t.createdAt) }}
            </div>

            <div class="q-mt-sm row q-gutter-xs tags-row">
              <q-chip
                v-for="tag in t.tags || []"
                :key="tag"
                dense
                square
                color="grey-3"
                text-color="blue-grey-9"
                class="tag-chip"
              >
                {{ tag }}
              </q-chip>
            </div>
          </div>
        </q-card-section>
      </q-card>

      <!-- Estado vazio -->
      <div
        v-if="!loading && threads.length === 0"
        class="empty-state column items-center justify-center q-my-xl text-center"
      >
        <q-icon name="forum" size="72px" color="grey-5" class="q-mb-sm" />
        <div class="text-h6 text-grey-7 q-mb-xs">Nenhum tópico encontrado</div>
        <div class="text-subtitle2 text-grey-6 q-mb-md">
          {{ search ? 'Tente ajustar sua busca ou' : 'Seja o primeiro a iniciar uma conversa —' }}
          crie um novo tópico nesta categoria.
        </div>
        <q-btn
          :style="{ backgroundColor: 'var(--system-color)' }"
          unelevated
          rounded
          no-caps
          class="pill-btn"
          icon="add_comment"
          label="Criar novo tópico"
          @click="showCreate = true"
        />
      </div>
    </div>

    <!-- Paginação -->
    <div class="row justify-center q-mt-md" v-if="!loading && total > 0">
      <q-pagination
        v-model="page"
        :max="maxPage"
        max-pages="6"
        boundary-numbers
        direction-links
        @update:model-value="fetchThreads"
      />
    </div>

    <!-- Dialog criar tópico -->
    <q-dialog v-model="showCreate" persistent>
      <q-card class="dialog-card">
        <q-card-section class="text-h6 text-primary">Novo tópico</q-card-section>
        <q-separator />
        <q-card-section class="q-gutter-md">
          <q-input v-model="form.title" label="Título *" outlined dense />
          <q-input
            v-model="form.firstPostContent"
            label="Mensagem inicial *"
            type="textarea"
            outlined
            autogrow
          />

          <div class="row items-center q-col-gutter-sm">
            <div class="col">
              <q-input
                v-model="tagInput"
                label="Adicionar tag (Enter)"
                outlined
                dense
                @keyup.enter.prevent="addTag"
              />
            </div>
            <div class="col-auto">
              <q-btn
                dense
                outline
                :style="{ backgroundColor: 'var(--system-color)' }"
                icon="add"
                label="Add"
                no-caps
                @click="addTag"
              />
            </div>
          </div>

          <div class="q-mt-xs">
            <q-chip
              v-for="(tag, i) in form.tags"
              :key="i"
              removable
              @remove="removeTag(i)"
              outline
              :style="{ backgroundColor: 'var(--system-color)' }"
              text-color="primary"
              class="q-mr-xs q-mb-xs"
            >
              {{ tag }}
            </q-chip>
          </div>
        </q-card-section>
        <q-separator />
        <q-card-actions align="right">
          <q-btn flat label="Cancelar" v-close-popup />
          <q-btn
            :style="{ backgroundColor: 'var(--system-color)' }"
            unelevated
            rounded
            no-caps
            class="pill-btn"
            label="Criar"
            :loading="saving"
            @click="create"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <q-inner-loading :showing="loading"><q-spinner color="primary" /></q-inner-loading>
  </q-page>
</template>

<script setup>
import { onMounted, ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import ForumService from 'src/services/ForumService'
import { Notify, date } from 'quasar'

const route = useRoute()
const categoryId = Number(route.params.categoryId)

const categoryMap = {
  1: 'ACOLHIMENTO',
  2: 'EDUCAÇÃO',
  3: 'GRUPO PARA AUTISTAS',
  4: 'GRUPO PARA FAMILIARES',
  5: 'ENCONTROS',
}
const categoryTitle = categoryMap[categoryId] || 'FÓRUM'

const loading = ref(true)
const threads = ref([])
const page = ref(1)
const pageSize = 10
const total = ref(0)
const search = ref('')

const showCreate = ref(false)
const saving = ref(false)
const form = ref({ title: '', firstPostContent: '', tags: [], categoryId })
const tagInput = ref('')

const maxPage = computed(() => Math.max(1, Math.ceil(total.value / pageSize)))

function formatDate(dt) {
  try {
    return date.formatDate(dt, 'DD/MM/YYYY, HH:mm')
  } catch {
    return new Date(dt).toLocaleString()
  }
}

function addTag() {
  const v = (tagInput.value || '').trim()
  if (!v) return
  if (!form.value.tags.includes(v)) form.value.tags.push(v)
  tagInput.value = ''
}
function removeTag(i) {
  form.value.tags.splice(i, 1)
}

async function fetchThreads(p = page.value) {
  loading.value = true
  page.value = p
  try {
    const res = await ForumService.GetThreads({
      categoryId,
      page: page.value,
      pageSize,
      search: search.value,
    })
    threads.value = res.items || []
    total.value = res.total || 0
  } catch (e) {
    Notify.create({ type: 'negative', message: 'Falha ao carregar tópicos.' })
    console.error('GetThreads:', e)
  } finally {
    loading.value = false
  }
}

async function create() {
  if (!form.value.title?.trim() || !form.value.firstPostContent?.trim()) {
    Notify.create({ type: 'warning', message: 'Preencha título e mensagem.' })
    return
  }
  saving.value = true
  try {
    await ForumService.CreateThread(form.value)
    showCreate.value = false
    form.value = { title: '', firstPostContent: '', tags: [], categoryId }
    await fetchThreads(1)
    Notify.create({ type: 'positive', message: 'Tópico criado!' })
  } catch (e) {
    const msg = e?.response?.data || 'Erro ao criar tópico.'
    Notify.create({ type: 'negative', message: msg })
  } finally {
    saving.value = false
  }
}

onMounted(fetchThreads)
</script>

<style scoped>
.threads-page {
  background: #f6f9fc;
  min-height: 100vh;
}

/* =================== HEADER =================== */
.header-row {
  gap: 12px;
}
.header-actions {
  flex-wrap: wrap;
}
.search-input {
  width: 280px;
}

/* permite quebra saudável no header */
.card-head {
  flex-wrap: wrap;
}
.card-head .text-h6 {
  line-height: 1.2;
}

/* =================== CARDS =================== */
.thread-card {
  border-radius: 14px;
  background: #fff;
  transition:
    box-shadow 0.18s ease,
    transform 0.18s ease;
}
.thread-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.12);
}

/* linha do card permite quebrar no mobile */
.card-row {
  display: flex;
  flex-wrap: nowrap;
}
.card-title-row {
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
  gap: 8px;
  min-width: 0; /* habilita ellipsis */
}
.view-chip {
  flex: 0 0 auto;
}

/* chips/tags */
.tags-row {
  flex-wrap: wrap;
}
.tag-chip {
  background: #e9eef6 !important;
  border-radius: 6px;
}

/* estado vazio */
.empty-state {
  min-height: 40vh;
}

/* botão estilo pílula (reutilizável) */
.pill-btn {
  border-radius: 9999px !important;
  padding: 6px 22px;
  font-weight: 600;
  transition: all 0.2s ease;
}
.pill-btn:hover {
  box-shadow: 0 2px 10px rgba(33, 150, 243, 0.25);
}

/* =================== DIALOG =================== */
.dialog-card {
  width: 92vw;
  max-width: 700px;
}
@media (min-width: 720px) {
  .dialog-card {
    width: 560px;
  }
}

/* =================== BREAKPOINTS =================== */

/* Tablet e abaixo */
@media (max-width: 1024px) {
  .search-input {
    width: 220px;
  }
}

/* Mobile grande */
@media (max-width: 760px) {
  /* header quebra em 2 linhas:
     - título ocupa a linha de cima,
     - busca+botão descem e ocupam 100% */
  .card-head .text-h6 {
    flex: 1 0 100%;
    margin-bottom: 6px;
  }
  .header-actions {
    width: 100%;
    justify-content: flex-end;
    margin-top: 4px;
  }
  .search-input {
    width: 100%;
    max-width: 100%;
  }

  /* card: avatar sobe, conteúdo quebra para baixo */
  .card-row {
    flex-wrap: wrap;
  }
  .card-row .q-avatar {
    margin-bottom: 8px;
  }
  .view-chip {
    margin-left: auto;
  }

  /* título/chip em linhas separadas para não cortar texto */
  .card-title-row {
    flex-wrap: wrap;
  }
  .card-title-row .text-body1 {
    flex: 1 1 100%;
  }
}

/* Mobile pequeno */
@media (max-width: 360px) {
  .threads-page {
    padding-left: 8px;
    padding-right: 8px;
  }
  .tag-chip {
    font-size: 11px;
  }
}
</style>
