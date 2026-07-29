<template>
  <div class="relative-position bell-zfix">
    <!-- Sino -->
    <q-btn round dense flat icon="notifications" @click.stop="toggleMenu">
      <!-- Badge com total de novos -->
      <q-badge v-if="totalRecent > 0" floating class="cursor-pointer" @click.stop="goRecent">
        {{ totalRecentDisplay }}
      </q-badge>
    </q-btn>

    <!-- 📬 Menu -->
    <q-menu
      v-model="menu"
      anchor="bottom right"
      self="top right"
      :offset="[0, 8]"
      fit
      persistent
      @before-show="fetchData"
    >
      <q-card style="min-width: 360px; max-width: 460px; max-height: 70vh; overflow: auto">
        <!-- Cabeçalho -->
        <q-card-section class="row items-center q-gutter-sm">
          <q-icon name="notifications" />
          <div class="text-subtitle1 text-weight-medium">Notificações do Fórum</div>
          <q-space />
          <q-btn dense flat round icon="refresh" :loading="loading" @click="fetchData" />
        </q-card-section>

        <q-separator />

        <!-- Carregando -->
        <q-card-section v-if="loading" class="q-pa-md">
          <div class="row items-center q-gutter-sm">
            <q-spinner size="24px" />
            <div>Carregando…</div>
          </div>
        </q-card-section>

        <!-- Erro -->
        <q-card-section v-else-if="error" class="q-pa-md">
          <div class="text-negative q-mb-xs">Falha ao carregar notificações.</div>
          <div class="text-caption text-grey-7">{{ error }}</div>
          <q-btn
            class="q-mt-sm"
            dense
            outline
            color="primary"
            label="Tentar novamente"
            @click="fetchData"
          />
        </q-card-section>

        <!-- Vazio -->
        <q-card-section v-else-if="items.length === 0" class="q-pa-md">
          <div class="text-grey-7">Sem novidades por aqui.</div>
        </q-card-section>

        <!-- Lista -->
        <q-list v-else separator>
          <q-item v-for="n in items" :key="n.threadId" clickable @click="goThread(n.threadId)">
            <q-item-section>
              <div class="text-body2 text-primary text-weight-medium ellipsis-2-lines">
                {{ n.threadTitle }}
              </div>

              <div class="text-caption text-grey-8 ellipsis-2-lines q-mt-xs">
                {{ shortPreview(n.lastPostPreview) }}
              </div>

              <div class="row items-center q-gutter-xs q-mt-xs">
                <q-badge color="grey-4" text-color="black" :label="formatWhen(n.lastActivityAt)" />
                <q-badge
                  v-if="n.recentPostsCount > 0"
                  color="primary"
                  :label="n.recentPostsCount + ' novos'"
                />
              </div>
            </q-item-section>

            <q-item-section side top>
              <q-icon name="chevron_right" />
            </q-item-section>
          </q-item>
        </q-list>

        <q-separator />

        <!-- Rodapé -->
        <q-card-actions align="between">
          <q-btn flat color="primary" label="Marcar tudo como lido" @click="markAllAsSeen" />
          <q-btn flat color="primary" label="Ver todas" @click="goRecent" />
        </q-card-actions>
      </q-card>
    </q-menu>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { date as $date, Notify } from 'quasar'
import { useRouter } from 'vue-router'
import { ForumService } from 'src/services/ForumService'

const router = useRouter()
const menu = ref(false)
const loading = ref(false)
const error = ref('')
const items = ref([])

function formatWhen(iso) {
  try {
    return $date.formatDate(iso, 'DD/MM/YYYY HH:mm')
  } catch {
    const d = new Date(iso)
    return isNaN(d.getTime()) ? '-' : d.toLocaleString()
  }
}

function shortPreview(txt) {
  if (!txt) return ''
  const s = txt.trim()
  return s.length > 140 ? s.slice(0, 140) + '…' : s
}

const totalRecent = computed(() =>
  items.value.reduce((acc, n) => acc + (n.recentPostsCount || 0), 0),
)
const totalRecentDisplay = computed(() => (totalRecent.value > 99 ? '99+' : totalRecent.value))

// Carrega notificações
async function fetchData() {
  loading.value = true
  error.value = ''
  try {
    items.value = await ForumService.getNotifications()
  } catch (e) {
    console.warn('Bell: falha ao carregar notificações', e?.response?.status, e?.message)
    items.value = []
    error.value = 'Falha ao carregar'
  } finally {
    loading.value = false
  }
}

// Alterna o menu
async function toggleMenu() {
  menu.value = !menu.value
  if (menu.value && items.value.length === 0) await fetchData()
}

// Vai para o tópico (marca como lido local e no back)
async function goThread(threadId) {
  menu.value = false

  // Atualiza no backend
  try {
    await ForumService.markVisited(threadId)
  } catch {
    // ignora erro silenciosamente
  }

  // Atualiza localmente (remove da lista)
  items.value = items.value.filter((x) => x.threadId !== threadId)

  // Redireciona
  router.push({ name: 'forum-thread', params: { threadId } })
}

// Vai para categoria com novidades (ou menu principal)
function goRecent() {
  menu.value = false
  const first = items.value.find((x) => (x.recentPostsCount || 0) > 0)
  if (first?.categoryId) {
    router.push({
      name: 'forum-threads',
      params: { categoryId: first.categoryId },
      query: { recent: '1' },
    })
  } else {
    router.push({ name: 'forum-menu' })
  }
}

// Marcar todas as notificações como lidas
async function markAllAsSeen() {
  try {
    await ForumService.markAllSeen()
    items.value = []
    Notify.create({ type: 'positive', message: 'Tudo marcado como lido.' })
  } catch {
    Notify.create({ type: 'negative', message: 'Erro ao marcar como lido.' })
  }
}

onMounted(fetchData)

// debug em dev
if (process.env.DEV) {
  window.menu = menu
  window.ForumService = ForumService
}
</script>

<style scoped>
.ellipsis-2-lines {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.bell-zfix {
  position: relative;
  z-index: 3000;
}
.cursor-pointer {
  cursor: pointer;
}
</style>
