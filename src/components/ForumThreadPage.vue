<template>
  <div class="thread-root">
    <!-- Cabeçalho -->
    <div class="row items-center q-mb-xs">
      <q-btn
        flat
        dense
        color="black"
        icon="arrow_back"
        label="Voltar"
        no-caps
        @click="$router.back()"
      />
      <q-space />
      <q-btn
        dense
        flat
        color="primary"
        :icon="subscribed ? 'notifications_active' : 'notifications_none'"
        :label="subscribed ? 'Seguindo' : 'Seguir'"
        class="follow-btn"
        @click="toggleSubscribe"
      />
    </div>

    <!-- Título do tópico -->
    <div class="row items-center q-mb-md">
      <div class="text-h6 text-primary text-bold ellipsis">{{ title || 'TÓPICO' }}</div>
    </div>

    <q-separator class="q-mb-md" />

    <!-- Mensagens agrupadas -->
    <div class="column q-gutter-sm">
      <template v-for="(group, gi) in groupedPosts" :key="`grp-${gi}-${group.key}`">
        <div class="row justify-center q-my-sm">
          <q-chip color="grey-3" text-color="blue-grey-9" dense>{{ group.label }}</q-chip>
        </div>

        <div
          v-for="p in group.items"
          :key="p.id"
          class="message-block"
          :class="isMine(p.authorEmail) ? 'sent' : 'received'"
        >
          <div class="message-inner" :class="isMine(p.authorEmail) ? 'is-sent' : 'is-recv'">
            <!-- Mensagem -->
            <q-chat-message
              :name="displayName(p)"
              :stamp="formatDateTime(p.createdAt)"
              :sent="isMine(p.authorEmail)"
              :bg-color="isMine(p.authorEmail) ? 'primary' : 'grey-2'"
              :text-color="isMine(p.authorEmail) ? 'white' : 'dark'"
              class="forum-message"
            >
              <template #avatar>
                <!-- Avatar com overlay de edição para *minhas* mensagens -->
                <div
                  class="avatar-wrapper"
                  :class="{ 'can-edit': isMine(p.authorEmail) }"
                  :title="isMine(p.authorEmail) ? 'Alterar imagem' : ''"
                  @click.stop="maybePickAvatar(p)"
                >
                  <q-avatar v-if="effectivePhoto(p)" size="40px" class="msg-avatar">
                    <img
                      :src="effectivePhoto(p)"
                      :alt="displayName(p)"
                      referrerpolicy="no-referrer"
                      crossorigin="anonymous"
                      @error="onAvatarError(p)"
                    />
                  </q-avatar>

                  <q-avatar
                    v-else
                    size="40px"
                    :color="avatarColor(p.authorEmail).color"
                    :text-color="avatarColor(p.authorEmail).textColor"
                    class="msg-avatar"
                  >
                    {{ (p.authorName || p.authorEmail || '?').charAt(0).toUpperCase() }}
                  </q-avatar>

                  <div v-if="isMine(p.authorEmail)" class="avatar-overlay">Alterar imagem</div>
                </div>
              </template>

              <div class="bubble-wrap">
                <div class="message-content" v-html="format(p.content)"></div>

                <div
                  v-if="p.attachments?.length"
                  class="attach-line"
                  :class="isMine(p.authorEmail) ? 'is-sent' : 'is-recv'"
                >
                  <template v-for="a in p.attachments" :key="a.id">
                    <q-icon name="attach_file" size="18px" class="q-mr-xs" />
                    <a :href="a.filePath" target="_blank" rel="noopener">{{ a.fileName }}</a>
                  </template>
                </div>
              </div>
            </q-chat-message>

            <!-- Ações fixas (mesma largura da bolha) -->
            <div class="actions-static">
              <!-- Resumo de reações + flyout -->
              <div class="emoji-summary" tabindex="0">
                <div class="reactions-summary">
                  <span
                    v-for="r in reactionSummary(p)"
                    :key="r.key"
                    class="summary-chip"
                    :title="summaryTitle[r.key]"
                  >
                    {{ r.emoji }} <small>{{ r.count }}</small>
                  </span>
                  <span v-if="!reactionSummary(p).length" class="summary-empty">Reaja 😊</span>
                </div>

                <!-- Flyout -->
                <div class="emoji-flyout">
                  <button class="emoji-chip" @click.stop="react(p, 'like')" title="Curtir (👍)">
                    👍 <span>{{ getCount(p, 'like') }}</span>
                  </button>
                  <button class="emoji-chip" @click.stop="react(p, 'smile')" title="Sorriso (😊)">
                    😊 <span>{{ getCount(p, 'smile') }}</span>
                  </button>
                  <button class="emoji-chip" @click.stop="react(p, 'heart')" title="Amei (❤️)">
                    ❤️ <span>{{ getCount(p, 'heart') }}</span>
                  </button>
                  <button class="emoji-chip" @click.stop="react(p, 'joy')" title="Risos (😂)">
                    😂 <span>{{ getCount(p, 'joy') }}</span>
                  </button>
                  <button class="emoji-chip" @click.stop="react(p, 'wow')" title="Uau (😮)">
                    😮 <span>{{ getCount(p, 'wow') }}</span>
                  </button>
                  <button class="emoji-chip" @click.stop="react(p, 'love')" title="Apaixonado (😍)">
                    😍 <span>{{ getCount(p, 'love') }}</span>
                  </button>
                </div>
              </div>

              <!-- Denunciar (oculta para o próprio autor) -->
              <q-btn
                v-if="!isMine(p.authorEmail)"
                flat
                dense
                no-caps
                icon="flag"
                label="Denunciar"
                class="report-chip"
                @click.stop="openReportDialog(p)"
              />
            </div>
          </div>
        </div>
      </template>
    </div>

    <!-- Paginação -->
    <div class="row justify-center q-mt-md">
      <q-pagination
        v-model="page"
        :max="maxPage"
        max-pages="6"
        boundary-numbers
        direction-links
        @update:model-value="fetchPosts"
      />
    </div>

    <!-- Composer -->
    <q-card class="composer q-mt-lg">
      <q-card-section>
        <div class="row items-start q-gutter-sm">
          <q-avatar size="36px" color="blue-2" text-color="blue-10">{{ myInitial }}</q-avatar>

          <q-input
            v-model="newPost"
            class="col reply-input"
            placeholder="Escreva uma mensagem acolhedora…"
            type="textarea"
            autogrow
            outlined
            rounded
          >
            <template #append>
              <q-btn
                flat
                round
                dense
                icon="attach_file"
                @click="fileInput?.click()"
                :title="files.length ? `${files.length} anexos` : 'Anexar arquivo(s)'"
              />
            </template>
          </q-input>

          <input
            ref="fileInput"
            type="file"
            multiple
            accept="image/*,video/*,application/pdf"
            class="hidden-file"
            @change="onPickFiles"
          />
        </div>

        <div v-if="files.length" class="row items-center q-gutter-xs q-mt-xs">
          <q-chip
            v-for="(f, i) in files"
            :key="i"
            dense
            outline
            color="primary"
            text-color="primary"
            removable
            @remove="removeFile(i)"
          >
            <q-icon name="attach_file" size="16px" class="q-mr-xs" />
            {{ f.name }}
          </q-chip>
        </div>

        <div class="row items-center q-mt-sm">
          <q-space />
          <q-btn
            color="primary"
            unelevated
            rounded
            no-caps
            class="pill-btn"
            label="Enviar"
            :loading="posting"
            @click="send"
          />
        </div>
      </q-card-section>
    </q-card>

    <q-inner-loading :showing="loading">
      <q-spinner size="40px" color="primary" />
    </q-inner-loading>

    <!-- input escondido usado pelo overlay do avatar -->
    <input
      ref="avatarInput"
      type="file"
      accept="image/*"
      class="hidden-file"
      @change="onPickAvatar"
    />

    <!-- ===================== DIALOG DENÚNCIA ===================== -->
    <q-dialog v-model="reportDialog" persistent transition-show="scale" transition-hide="scale">
      <q-card class="report-card">
        <q-card-section class="row items-center q-pb-none">
          <div class="text-h6">Denunciar postagem</div>
          <q-space />
          <q-btn icon="close" flat round dense v-close-popup />
        </q-card-section>

        <q-card-section>
          <div class="text-body2 text-grey-7 q-mb-sm">
            Explique o motivo da denúncia. A postagem será enviada à moderação para investigação.
          </div>

          <q-select
            v-model="reportForm.reason"
            :options="reportReasons"
            option-value="value"
            option-label="label"
            label="Motivo"
            dense
            outlined
            emit-value
            map-options
            class="q-mb-sm"
            :rules="[(v) => !!v || 'Selecione um motivo']"
          />

          <q-input
            v-model="reportForm.details"
            type="textarea"
            outlined
            autogrow
            label="Detalhes (opcional)"
            placeholder="Inclua contexto, prints ou trechos problemáticos…"
          />
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancelar" v-close-popup />
          <q-btn
            color="primary"
            unelevated
            rounded
            label="DENUNCIAR"
            :disable="!reportForm.reason"
            :loading="reporting"
            class="pill-btn"
            @click="submitReport"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
    <!-- ============================================================ -->
  </div>
</template>

<script setup>
import { onMounted, ref, computed, watch } from 'vue'
import { ForumService } from 'src/services/ForumService'
import { Notify, date } from 'quasar'

defineOptions({ name: 'ForumThreadPage' })

/* ===== Props ===== */
const props = defineProps({
  threadId: { type: Number, required: true },
  initialTitle: { type: String, default: '' },
})

/* ===== Estado ===== */
const currentEmail = (
  localStorage.getItem('userEmail') ||
  localStorage.getItem('email') ||
  ''
).toLowerCase()
const title = ref(String(props.initialTitle || ''))

const posts = ref([])
const page = ref(1)
const pageSize = 20
const total = ref(0)
const loading = ref(true)
const newPost = ref('')
const posting = ref(false)
const subscribed = ref(readSubCache(props.threadId)) // inicia do cache
const files = ref([])
const fileInput = ref(null)

/* ===== Avatares por usuário (catálogo local por e-mail) ===== */
const avatarInput = ref(null)
const forumAvatars = ref(loadForumAvatars())

function loadForumAvatars() {
  try {
    const raw = localStorage.getItem('forumAvatars')
    return raw ? JSON.parse(raw) : {}
  } catch (err) {
    void err
    return {}
  }
}
function saveForumAvatars() {
  try {
    localStorage.setItem('forumAvatars', JSON.stringify(forumAvatars.value))
  } catch (err) {
    console.warn('[Forum] Não foi possível salvar forumAvatars no localStorage:', err)
  }
}
function setLocalAvatar(email, url) {
  if (!email) return
  const key = String(email).toLowerCase()
  forumAvatars.value = { ...forumAvatars.value, [key]: url }
  saveForumAvatars()
}
function getLocalAvatar(email) {
  if (!email) return ''
  return forumAvatars.value[String(email).toLowerCase()] || ''
}

const maxPage = computed(() => Math.max(1, Math.ceil(total.value / pageSize)))
const myInitial = (currentEmail || '?').charAt(0).toUpperCase()

function isMine(email) {
  return (email || '').toLowerCase() === currentEmail && !!currentEmail
}

function displayName(p) {
  return p.authorName || p.authorEmail || 'Usuário'
}

function avatarColor(email) {
  if (!email) return { color: 'grey-3', textColor: 'dark', label: '?' }
  const colors = ['blue-2', 'amber-2', 'green-2', 'purple-2', 'cyan-2']
  const index = email.charCodeAt(0) % colors.length
  return { color: colors[index], textColor: 'blue-10', label: email.charAt(0).toUpperCase() }
}

// ===== Base para caminhos relativos de foto =====
const API_BASE_URL =
  window.location.hostname === 'localhost'
    ? 'https://localhost:7238'
    : 'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net'

// URL efetiva usada no <img>
function effectivePhoto(p) {
  if (!p) return ''
  if (p._photoBroken) return ''

  // 1) override local por e-mail
  const local = getLocalAvatar(p.authorEmail)
  if (local) return local

  // 2) foto do back (Users.Photo)
  const fromBack = resolvePhoto(p)
  if (fromBack) return fromBack

  return ''
}

function resolvePhoto(p) {
  const raw = String(p.authorPhotoUrl || '').trim()
  if (!raw) return ''
  if (/^(blob:|about:)/i.test(raw)) return ''
  if (raw.startsWith('http') || raw.startsWith('data:')) return raw
  if (raw.startsWith('//')) return window.location.protocol + raw
  if (raw.startsWith('/')) return API_BASE_URL + raw
  return API_BASE_URL + '/' + raw.replace(/^\.?\/+/, '')
}

function onAvatarError(p) {
  p._photoBroken = true
}

function format(text) {
  if (!text) return ''
  const esc = text.replace(/</g, '&lt;').replace(/>/g, '&gt;')
  const withLinks = esc.replace(/(https?:\/\/\S+)/g, '<a href="$1" target="_blank">$1</a>')
  return withLinks.replace(/\n/g, '<br/>')
}

function formatDateTime(dt) {
  try {
    return date.formatDate(dt, 'DD/MM/YYYY HH:mm')
  } catch {
    return new Date(dt).toLocaleString()
  }
}

/* ===== Reações (inclui Curtir 👍) ===== */
const emojiMap = { like: '👍', smile: '😊', heart: '❤️', joy: '😂', wow: '😮', love: '😍' }
const summaryTitle = {
  like: 'Curtidas',
  smile: 'Sorrisos',
  heart: 'Amei',
  joy: 'Risos',
  wow: 'Uau',
  love: 'Apaixonado',
}

// garante que o objeto tenha todas as chaves
function ensureReactions(obj) {
  const base = { like: 0, smile: 0, heart: 0, joy: 0, wow: 0, love: 0 }
  return { ...base, ...(obj || {}) }
}

function getCount(p, k) {
  const r = ensureReactions(p.reactions)
  return typeof r[k] === 'number' ? r[k] : 0
}

function reactionSummary(p) {
  const r = ensureReactions(p.reactions)
  const items = Object.keys(emojiMap).map((k) => ({ key: k, emoji: emojiMap[k], count: r[k] || 0 }))
  return items.filter((i) => i.count > 0).sort((a, b) => b.count - a.count)
}

/* ===== Agrupamento por dia ===== */
const groupedPosts = computed(() => {
  const groups = {}
  for (const p of posts.value) {
    const d = new Date(p.createdAt)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    if (!groups[key]) groups[key] = []
    groups[key].push(p)
  }
  return Object.keys(groups)
    .sort()
    .map((k) => ({
      key: k,
      label: new Date(k).toLocaleDateString(),
      items: groups[k],
    }))
})

/* ===== Carregar mensagens ===== */
async function fetchPosts(p = page.value) {
  loading.value = true
  page.value = p
  try {
    const res = await ForumService.getPosts({
      threadId: props.threadId,
      page: page.value,
      pageSize,
    })
    posts.value = res.items || []
    total.value = res.total || 0

    // normaliza reações (com Curtir)
    for (const it of posts.value) {
      it.reactions = ensureReactions(it.reactions)
    }

    if (!title.value && res.items?.length) {
      title.value = res.items[0].threadTitle || title.value
    }
  } catch {
    Notify.create({ type: 'negative', message: 'Falha ao carregar mensagens.' })
  } finally {
    loading.value = false
  }
}

/* ===== Helpers de cache do "Seguir" ===== */
function readSubCache(threadId) {
  try {
    return localStorage.getItem(`thread:sub:${threadId}`) === '1'
  } catch (err) {
    void err
    return false
  }
}
function writeSubCache(threadId, val) {
  try {
    localStorage.setItem(`thread:sub:${threadId}`, val ? '1' : '0')
  } catch (err) {
    // ignora falhas de storage (modo privado, quota, etc.)
    void err
  }
}

/* ===== Status "Seguir" ===== */
async function loadSubscribedStatus() {
  try {
    const res = await ForumService.isSubscribed(props.threadId)
    const serverVal = !!res?.subscribed
    if (serverVal !== subscribed.value) {
      subscribed.value = serverVal
      writeSubCache(props.threadId, serverVal)
    }
  } catch (err) {
    console.warn('Erro ao verificar inscrição:', err)
    // mantém valor do cache para não piscar
  }
}

async function bootstrap() {
  try {
    if (typeof ForumService.increaseView === 'function') {
      await ForumService.increaseView(props.threadId)
    }
  } catch {
    /* ignora falha de contagem */
  }
  await fetchPosts()
  // botão já veio do cache; agora confirma com o servidor
  loadSubscribedStatus()
}

/* ===== Reagir ===== */
async function react(p, type) {
  try {
    if (typeof ForumService.react === 'function') {
      const dict = await ForumService.react(p.id, type)
      p.reactions = ensureReactions(dict)
      return
    }
    // fallback
    p.reactions = ensureReactions(p.reactions)
    p.reactions[type] = Math.max(0, (p.reactions[type] || 0) + 1)
  } catch {
    Notify.create({ type: 'negative', message: 'Não foi possível reagir.' })
  }
}

/* ======= Denúncia ======= */
const reportDialog = ref(false)
const reportPost = ref(null)
const reporting = ref(false)
const reportForm = ref({ reason: '', details: '' })

const reportReasons = [
  { value: 'spam', label: 'Spam / propaganda' },
  { value: 'harassment', label: 'Assédio / discurso de ódio' },
  { value: 'nsfw', label: 'Conteúdo impróprio (NSFW)' },
  { value: 'misinfo', label: 'Informação enganosa' },
  { value: 'illegal', label: 'Atividade ilegal' },
  { value: 'other', label: 'Outro' },
]

function openReportDialog(p) {
  reportPost.value = p
  reportForm.value = { reason: '', details: '' }
  reportDialog.value = true
}

async function submitReport() {
  if (!reportForm.value.reason || !reportPost.value?.id) return
  reporting.value = true
  try {
    const payload = { reason: reportForm.value.reason, details: reportForm.value.details }
    const res = await ForumService.report(reportPost.value.id, payload)

    reportDialog.value = false

    if (res?.reported === false && res?.message) {
      Notify.create({ type: 'warning', message: res.message })
    } else {
      const hiddenMsg = res?.hidden ? ' O post foi ocultado automaticamente.' : ''
      const base = 'Denúncia enviada para moderação.'
      Notify.create({ type: 'info', message: base + hiddenMsg })
    }
  } catch (err) {
    const msg =
      err?.response?.data?.message ||
      err?.response?.data?.error ||
      err?.message ||
      'Falha ao denunciar o post.'
    Notify.create({ type: 'negative', message: String(msg) })
  } finally {
    reporting.value = false
  }
}

/* ===== Anexos ===== */
function onPickFiles(evt) {
  const list = Array.from(evt.target?.files || [])
  files.value = files.value.concat(list)
  evt.target.value = ''
}
function removeFile(i) {
  files.value.splice(i, 1)
}

/* ===== Enviar ===== */
async function send() {
  if (!newPost.value.trim()) {
    Notify.create({ type: 'warning', message: 'Escreva algo antes de enviar.' })
    return
  }
  posting.value = true
  try {
    const post = await ForumService.createPost({ threadId: props.threadId, content: newPost.value })
    for (const f of files.value) {
      try {
        await ForumService.uploadAttachment(post.id, f)
      } catch {
        Notify.create({ type: 'warning', message: `Falhou ao anexar: ${f.name}` })
      }
    }
    files.value = []
    newPost.value = ''
    await fetchPosts(Math.max(page.value, maxPage.value))
    Notify.create({ type: 'positive', message: 'Publicado!' })
  } catch {
    Notify.create({ type: 'negative', message: 'Erro ao publicar.' })
  } finally {
    posting.value = false
  }
}

/* ===== Seguir tópico ===== */
async function toggleSubscribe() {
  // UI otimista + cache imediato
  const prev = subscribed.value
  subscribed.value = !prev
  writeSubCache(props.threadId, subscribed.value)

  try {
    const res = await ForumService.toggleSubscribe(props.threadId)
    const serverVal = !!res.subscribed
    subscribed.value = serverVal
    writeSubCache(props.threadId, serverVal)
    Notify.create({
      type: serverVal ? 'positive' : 'info',
      message: serverVal ? 'Você está seguindo este tópico.' : 'Você deixou de seguir este tópico.',
    })
  } catch {
    // desfaz se der erro
    subscribed.value = prev
    writeSubCache(props.threadId, prev)
    Notify.create({ type: 'negative', message: 'Não foi possível alterar a assinatura do tópico.' })
  }
}

/* ======= Foto do Fórum (overlay no avatar) ======= */
function maybePickAvatar(p) {
  if (isMine(p.authorEmail)) {
    avatarInput.value?.click()
  }
}

async function onPickAvatar(evt) {
  const file = evt.target?.files?.[0]
  evt.target.value = ''
  if (!file) return

  try {
    if (typeof ForumService.uploadForumPhoto === 'function') {
      try {
        const { url } = await ForumService.uploadForumPhoto(file)
        if (url) {
          setLocalAvatar(currentEmail, url)
          Notify.create({ type: 'positive', message: 'Foto do Fórum atualizada!' })
          posts.value = posts.value.map((x) => ({ ...x }))
          return
        }
      } catch {
        /* fallback para DataURL local */
      }
    }

    const dataUrl = await fileToDataURL(file)
    setLocalAvatar(currentEmail, dataUrl)
    Notify.create({ type: 'positive', message: 'Foto do Fórum definida localmente.' })
    posts.value = posts.value.map((x) => ({ ...x }))
  } catch {
    Notify.create({ type: 'negative', message: 'Não foi possível atualizar a foto.' })
  }
}

function fileToDataURL(file) {
  return new Promise((resolve, reject) => {
    const fr = new FileReader()
    fr.onload = () => resolve(fr.result)
    fr.onerror = () => reject(new Error('Falha ao ler arquivo'))
    fr.readAsDataURL(file)
  })
}

/* boots */
onMounted(bootstrap)
/* se trocar o threadId via rota, recarrega */
watch(
  () => props.threadId,
  () => {
    page.value = 1
    title.value = props.initialTitle || ''
    subscribed.value = readSubCache(props.threadId) // pega do cache do novo tópico
    fetchPosts(1)
    loadSubscribedStatus() // confirma com o servidor
  },
)
</script>

<style scoped>
/* evita scrollbar horizontal causada pelo flyout */
.thread-root {
  overflow-x: hidden;
}

/* bloco por mensagem */
.message-block {
  display: flex;
  flex-direction: column;
  margin-bottom: 18px;
}
.message-block.sent {
  align-items: flex-end;
}
.message-block.received {
  align-items: flex-start;
}

/* wrapper com a mesma largura da bolha */
.message-inner {
  display: inline-flex;
  flex-direction: column;
  max-width: 820px;
}
.message-inner.is-recv {
  margin-left: 56px;
} /* compensa avatar */
.message-inner.is-sent {
  margin-right: 56px;
}

.forum-message {
  margin: 0;
}

/* bolha */
:deep(.forum-message .q-message-text) {
  border-radius: 18px !important;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  padding: 10px 14px;
  display: inline-block; /* mantém ações alinhadas */
}
:deep(.forum-message .q-message-text:before) {
  display: none !important;
}

.message-content a {
  text-decoration: underline;
}

/* avatar imagem + overlay */
.avatar-wrapper {
  position: relative;
  display: inline-block;
}
.msg-avatar {
  width: 40px;
  height: 40px;
  flex: 0 0 40px;
  --avatar-size: 40px;
}
.msg-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  border-radius: 9999px;
}

/* overlay aparece só no hover quando pode editar */
.avatar-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  color: #fff;
  background: rgba(0, 0, 0, 0.45);
  border-radius: 9999px;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.15s ease;
  text-align: center;
  padding: 2px 6px;
  line-height: 1.1;
}
.avatar-wrapper.can-edit {
  cursor: pointer;
}
.avatar-wrapper.can-edit:hover .avatar-overlay {
  opacity: 1;
  pointer-events: auto;
}

/* anexos */
.attach-line {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 4px;
  flex-wrap: wrap;
  font-size: 13px;
}
.attach-line.is-sent a {
  color: #fff;
}
.attach-line.is-recv a {
  color: #1f2937;
}

/* ===== alinhar ações exatamente sob a bolha ===== */
.actions-static {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-top: 6px;
  width: auto;
  color: #607d8b;
}

.message-inner.is-recv .actions-static {
  align-self: flex-start;
  margin-left: calc(var(--avatar-size, 40px) + 12px);
}

.message-inner.is-sent .actions-static {
  align-self: flex-end;
  margin-right: calc(var(--avatar-size, 40px) + 12px);
}

/* resumo + flyout */
.emoji-summary {
  position: relative;
  display: inline-flex;
  align-items: center;
}
.reactions-summary {
  display: inline-flex;
  gap: 6px;
  flex-wrap: wrap;
}
.summary-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 6px;
  border-radius: 999px;
  background: #eceff1;
  color: #37474f;
  font-size: 13px;
}
.summary-chip small {
  font-size: 12px;
  color: #607d8b;
}
.summary-empty {
  color: #90a4ae;
  font-size: 13px;
}

/* flyout lateral (horizontal) */
.emoji-flyout {
  position: absolute;
  top: 50%;
  left: 100%; /* padrão: mensagens recebidas */
  transform: translateY(-50%) translateX(8px);
  display: flex;
  flex-direction: row;
  gap: 6px;
  background: rgba(255, 255, 255, 0.98);
  border: 1px solid rgba(0, 0, 0, 0.06);
  box-shadow: 0 8px 18px rgba(0, 0, 0, 0.1);
  padding: 6px 8px;
  border-radius: 999px;
  opacity: 0;
  pointer-events: none;
  transition:
    opacity 0.15s ease,
    transform 0.15s ease;
  z-index: 5;
}

/* quando é MINHA (direita), abre à esquerda da bolha */
.message-inner.is-sent .emoji-summary .emoji-flyout {
  left: auto;
  right: 100%;
  transform: translateY(-50%) translateX(-8px);
}

.emoji-summary:hover .emoji-flyout,
.emoji-summary:focus-within .emoji-flyout {
  opacity: 1;
  pointer-events: auto;
}

.emoji-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  padding: 4px 8px;
  border-radius: 999px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  background: #fff;
  color: #37474f;
  cursor: pointer;
}
.emoji-chip span {
  font-size: 12px;
  color: #607d8b;
}
.emoji-chip:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
}

/* Denunciar como chip cinza claro */
.report-chip {
  background: #eceff1 !important;
  color: #37474f !important;
  border-radius: 9999px;
  padding: 0 10px;
  height: 28px;
}
.report-chip :deep(.q-icon) {
  color: #607d8b !important;
}
.report-chip:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
}

/* Dialog denúncia */
.report-card {
  min-width: 360px;
  max-width: 560px;
}

/* composer */
.composer {
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.08);
}
.reply-input :deep(.q-field__control) {
  border-radius: 12px;
}

/* inputs invisíveis */
.hidden-file {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
}

/* botão seguir (flat) */
.follow-btn {
  font-weight: 500;
  transition: all 0.2s ease;
}
.follow-btn:hover {
  background: rgba(33, 150, 243, 0.08);
  border-radius: 8px;
}

/* estilo de botão em formato pílula */
.pill-btn {
  border-radius: 9999px !important;
  padding: 6px 22px;
  font-weight: 600;
  transition: all 0.2s ease;
}
.pill-btn:hover {
  box-shadow: 0 2px 10px rgba(33, 150, 243, 0.25);
}
.pill-btn:active {
  transform: scale(0.98);
}
</style>
