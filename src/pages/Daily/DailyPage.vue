<template>
  <q-page class="bg-grey-2 q-pa-md">
    <!-- Barra superior -->
    <div class="row items-center q-mb-md">
      <q-btn flat round dense icon="arrow_back" @click="goBack" />
      <div class="text-h6 q-ml-sm">DIÁRIO</div>
      <q-space />
    </div>

    <!-- Navegação semanal -->
    <div class="row items-center justify-between q-mb-sm">
      <q-btn flat round dense icon="chevron_left" @click="previousWeek" />
      <div class="text-center col">
        <div class="text-subtitle2 text-primary">{{ weekLabel }}</div>
      </div>
      <q-btn flat round dense icon="chevron_right" @click="nextWeek" />
    </div>

    <!-- Dias da semana -->
    <div class="row justify-between text-center q-mb-md">
      <div
        v-for="day in weekDays"
        :key="day.fullDate"
        class="column items-center cursor-pointer"
        @click="selectDay(day)"
      >
        <div class="text-caption text-uppercase text-primary">{{ day.label }}</div>
        <q-avatar
          size="36px"
          :color="day.selected ? 'primary' : 'grey-4'"
          :text-color="day.selected ? 'white' : 'dark'"
          class="q-mt-xs"
        >
          {{ day.date }}
        </q-avatar>
      </div>
    </div>

    <!-- Cards -->
    <div class="q-gutter-y-md">
      <transition-group name="fade" tag="div">
        <q-card
          v-for="item in visibleDailyData"
          :key="item.title"
          class="q-pa-md shadow-1 card-rounded"
          flat
          bordered
          :style="`background-color: ${item.color}`"
        >
          <div class="row justify-between items-center cursor-pointer">
            <div class="column" @click="toggleCard(item)">
              <div class="text-subtitle2 text-dark flex items-center">
                <span v-if="item.title === 'Humor'" class="q-mr-xs">😄</span>
                {{ item.title }}
              </div>
              <div class="text-caption q-mt-xs text-dark">{{ item.description }}</div>
            </div>

            <div class="row items-center">
              <!-- ✏️ editar tarefas só no card Atividades -->
              <q-btn
                v-if="item.title === 'Atividades'"
                flat
                round
                dense
                :style="{ backgroundColor: 'var(--system-color)' }"
                icon="edit"
                @click.stop="openEditTasks"
                class="q-mr-xs"
                aria-label="Editar tarefas"
              />
              <div class="text-caption text-bold text-dark q-mr-sm">
                Pontuação: {{ item.score }}
              </div>
              <q-btn
                v-if="isCustomCard(item.title)"
                flat
                round
                dense
                color="negative"
                icon="delete"
                @click="deleteCustomCard(item.title)"
              />
            </div>
          </div>

          <!-- Checklist / Emojis / Multimídia em ATIVIDADES -->
          <q-slide-transition>
            <div
              v-if="item.expanded"
              class="q-mt-sm q-pa-sm rounded-borders text-center"
              :style="`background-color: ${item.color}`"
            >
              <!-- Humor (emojis) -->
              <div v-if="item.title === 'Humor'" class="row justify-around q-mt-sm">
                <div
                  v-for="option in item.options"
                  :key="option.value"
                  class="cursor-pointer text-h4"
                  @click="toggleOption(item, option)"
                  :style="{
                    opacity: item.selectedOptions.includes(option.value) ? 1 : 0.4,
                    transition: 'opacity 0.2s',
                  }"
                >
                  {{ option.label }}
                </div>
              </div>

              <!-- Outras categorias (inclui Atividades) -->
              <div v-else>
                <!-- Lista de opções (checklist/seleção múltipla) -->
                <q-list dense>
                  <q-item
                    v-for="option in item.options"
                    :key="option.value"
                    clickable
                    v-ripple
                    @click="toggleOption(item, option)"
                  >
                    <q-item-section avatar>
                      <q-icon
                        :name="
                          item.selectedOptions.includes(option.value)
                            ? 'check_circle'
                            : 'radio_button_unchecked'
                        "
                        :color="item.selectedOptions.includes(option.value) ? 'green' : 'grey-6'"
                        size="22px"
                      />
                    </q-item-section>
                    <q-item-section>
                      <q-item-label>
                        {{ option.label }}
                        <span v-if="showPosNegBadge(item, option)" class="q-ml-xs text-caption">
                          <q-badge :color="option.isPositive ? 'positive' : 'negative'" outline>
                            {{ option.isPositive ? 'bom' : 'ruim' }}
                          </q-badge>
                        </span>
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                </q-list>

                <!-- 🔊🖼️ Registro multimodal APENAS no card ATIVIDADES -->
                <div
                  v-if="item.title === 'Atividades'"
                  class="q-mt-md bg-white rounded-borders q-pa-sm"
                >
                  <!-- Texto -->
                  <q-input
                    v-model="item.note"
                    label="Comentário do dia (Atividades)"
                    type="textarea"
                    outlined
                    dense
                    autogrow
                    @blur="persistAndRefresh(item)"
                  >
                    <template #prepend>
                      <q-icon name="notes" />
                    </template>
                  </q-input>

                  <!-- Pictogramas (duas linhas organizadas) -->
                  <div class="q-mt-md">
                    <div class="text-caption text-grey-8 q-mb-xs">Pictogramas</div>
                    <div class="pictogram-grid">
                      <button
                        v-for="pic in pictogramSet"
                        :key="pic.value"
                        type="button"
                        class="pictogram-btn"
                        :class="{ active: item.pictograms?.includes(pic.value) }"
                        @click="togglePictogram(item, pic.value)"
                      >
                        <span class="text-h5">{{ pic.icon }}</span>
                        <span class="text-caption">{{ pic.label }}</span>
                      </button>
                    </div>
                  </div>

                  <!-- Uploader (imagens e áudios, vários arquivos) -->
                  <div class="q-mt-md">
                    <div class="text-caption text-grey-8 q-mb-xs">Anexos (imagem/áudio)</div>
                    <q-uploader
                      accept="image/*,audio/*"
                      :multiple="true"
                      :auto-upload="false"
                      flat
                      bordered
                      :hide-upload-btn="true"
                      :style="{ background: '#fafafa' }"
                      label="Solte aqui ou clique para anexar"
                      @added="(files) => handleUpload(item, files)"
                    />
                    <!-- Galeria em duas linhas -->
                    <div v-if="(item.uploads || []).length" class="uploads-grid q-mt-sm">
                      <div
                        v-for="(up, idx) in item.uploads"
                        :key="up.id || idx"
                        class="upload-card"
                      >
                        <template v-if="up.type.startsWith('image/')">
                          <q-img :src="up.dataUrl" :ratio="1" class="rounded-borders" />
                        </template>
                        <template v-else-if="up.type.startsWith('audio/')">
                          <audio :src="up.dataUrl" controls style="width: 100%"></audio>
                        </template>
                        <div class="row items-center justify-between q-mt-xs">
                          <div class="text-caption ellipsis" style="max-width: 140px">
                            {{ up.name }}
                          </div>
                          <q-btn
                            dense
                            round
                            flat
                            color="negative"
                            icon="delete"
                            @click="removeUpload(item, idx)"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- Voz (Web Speech API) -->
                  <div class="q-mt-sm row items-center justify-between">
                    <div class="text-caption text-grey-7">
                      {{
                        speechSupported
                          ? 'Use o microfone para ditar um comentário'
                          : 'Reconhecimento de voz não suportado neste navegador.'
                      }}
                    </div>
                    <q-btn
                      v-if="speechSupported"
                      dense
                      :color="isRecording ? 'negative' : 'primary'"
                      :icon="isRecording ? 'stop' : 'mic'"
                      :label="isRecording ? 'Parar' : 'Gravar'"
                      @click="toggleVoice(item)"
                    />
                  </div>
                </div>
              </div>
            </div>
          </q-slide-transition>
        </q-card>
      </transition-group>
    </div>

    <!-- 📊 Resumo Semanal (gráfico + texto) -->
    <div ref="exportAreaRef" class="q-mt-lg q-pa-md bg-white rounded-borders shadow-1">
      <div class="row items-center justify-between q-mb-sm">
        <div class="text-h6 text-primary">Resumo semanal ({{ weekLabel }})</div>
        <q-btn
          outline
          :style="{ backgroundColor: 'var(--system-color)' }"
          icon="picture_as_pdf"
          label="Exportar PDF"
          @click="exportWeeklyPdf"
        />
      </div>

      <Bar :data="chartData" :options="chartOptions" />

      <div class="q-mt-md">
        <div class="text-subtitle2 text-primary q-mb-xs">Resumo em texto</div>
        <q-list bordered separator class="rounded-borders">
          <q-item>
            <q-item-section>
              <q-item-label
                ><b>Humor (média 1–5):</b> {{ summaries.humor.avg.toFixed(1) }}</q-item-label
              >
              <q-item-label caption>{{ summaries.humor.note }}</q-item-label>
            </q-item-section>
          </q-item>
          <q-item>
            <q-item-section>
              <q-item-label
                ><b>Sono (média horas):</b> {{ summaries.sono.avg.toFixed(1) }} h</q-item-label
              >
              <q-item-label caption>{{ summaries.sono.note }}</q-item-label>
            </q-item-section>
          </q-item>
          <q-item>
            <q-item-section>
              <q-item-label
                ><b>Alimentação (média 1–5):</b>
                {{ summaries.alimentacao.avg.toFixed(1) }}</q-item-label
              >
              <q-item-label caption>{{ summaries.alimentacao.note }}</q-item-label>
            </q-item-section>
          </q-item>
          <q-item>
            <q-item-section>
              <q-item-label
                ><b>Medicação (média 1–5):</b>
                {{ summaries.medicacao.avg.toFixed(1) }}</q-item-label
              >
              <q-item-label caption>{{ summaries.medicacao.note }}</q-item-label>
            </q-item-section>
          </q-item>

          <!-- Cards personalizados (dinâmico) -->
          <q-separator />
          <q-item v-for="c in summaries.customCards" :key="c.title">
            <q-item-section>
              <q-item-label
                ><b>{{ c.title }} (média 1–5):</b> {{ c.avg.toFixed(1) }}</q-item-label
              >
              <q-item-label caption>{{ c.note }}</q-item-label>
            </q-item-section>
          </q-item>
        </q-list>
      </div>
    </div>

    <!-- Botões -->
    <div class="q-mt-lg q-gutter-y-sm">
      <q-btn
        :style="{ backgroundColor: 'var(--system-color)' }"
        class="full-width text-white"
        label="METAS"
        @click="toggleGoals"
      />
      <q-btn
        outline
        :style="{ backgroundColor: 'var(--system-color)' }"
        class="full-width text-primary bg-white"
        label="Nova meta"
        icon="add"
        @click="createNewGoal"
      />
    </div>

    <!-- Metas -->
    <q-slide-transition>
      <div v-if="showGoals" class="q-mt-md">
        <div class="q-gutter-y-md">
          <q-card v-for="goal in goals" :key="goal.title" class="q-pa-md shadow-1 metas-card">
            <div class="row items-center justify-between">
              <div>
                <div class="text-subtitle2 text-dark">{{ goal.title }}</div>
                <div class="text-body2 q-mt-xs text-dark">{{ goal.description }}</div>
              </div>

              <q-btn
                v-if="isCustomGoal(goal.title)"
                flat
                round
                dense
                color="negative"
                icon="delete"
                class="q-ml-xs"
                @click="deleteCustomGoal(goal.title)"
              />
            </div>
          </q-card>
        </div>
      </div>
    </q-slide-transition>

    <!-- 🧩 Dialogo de Edição das Tarefas do card Atividades -->
    <q-dialog v-model="editTasksDialog">
      <q-card style="width: 460px; max-width: 95vw">
        <q-card-section class="row items-center justify-between">
          <div class="text-h6 text-primary">Editar tarefas do dia</div>
          <q-btn flat dense round icon="close" v-close-popup />
        </q-card-section>

        <q-separator />

        <q-card-section>
          <div
            v-for="(task, index) in editableTasks"
            :key="task.value || index"
            class="row items-center q-mb-sm q-col-gutter-sm"
          >
            <q-input v-model="task.label" outlined dense label="Nome da tarefa" class="col" />
            <q-btn flat dense color="negative" icon="delete" @click="removeTask(index)" />
          </div>

          <q-btn
            flat
            icon="add"
            :style="{ backgroundColor: 'var(--system-color)' }"
            label="Adicionar tarefa"
            @click="addTask"
          />

          <div class="q-mt-sm">
            <q-btn
              flat
              dense
              icon="restart_alt"
              color="grey-8"
              label="Restaurar lista padrão"
              @click="restoreDefaultTasks"
            />
          </div>
        </q-card-section>

        <q-separator />

        <q-card-actions align="right">
          <q-btn flat label="Cancelar" color="grey" v-close-popup />
          <q-btn
            flat
            label="Salvar"
            :style="{ backgroundColor: 'var(--system-color)' }"
            @click="saveTasks"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import dayjs from 'dayjs'
import 'dayjs/locale/pt-br'
import { useQuasar } from 'quasar'

// Chart.js
import { Bar } from 'vue-chartjs'
import { Chart as ChartJS, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js'
ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend)

// Export PDF
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'

dayjs.locale('pt-br')

// Navegação
const router = useRouter()
const goBack = () => router.back()
const createNewGoal = () => router.push('/novaMeta')
const $q = useQuasar()

// Estado principal
const currentDate = ref(dayjs())
const selectedDate = ref(currentDate.value)
const weekDays = ref([])
const showGoals = ref(true) // começa aberto
const goals = ref([])
const diaryByDate = ref({})

// ====== Reconhecimento de voz (Web Speech API) =====
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
const speechSupported = !!SpeechRecognition
const recognition = speechSupported ? new SpeechRecognition() : null
const isRecording = ref(false)
if (recognition) {
  recognition.lang = 'pt-BR'
  recognition.interimResults = false
  recognition.maxAlternatives = 1
}

// ====== Pictogramas locais (2 linhas organizadas) =====
const pictogramSet = [
  { value: 'rotina', icon: '🧩', label: 'Rotina' },
  { value: 'esporte', icon: '⚽', label: 'Esporte' },
  { value: 'estudo', icon: '📚', label: 'Estudo' },
  { value: 'musica', icon: '🎵', label: 'Música' },
  { value: 'banho', icon: '🛁', label: 'Banho' },
  { value: 'calma', icon: '🧘‍♂️', label: 'Calma' },
  { value: 'higiene', icon: '🧼', label: 'Higiene' },
  { value: 'fruta', icon: '🍎', label: 'Fruta' },
  { value: 'game', icon: '🎮', label: 'Jogo' },
  { value: 'familia', icon: '👨‍👩‍👧‍👦', label: 'Família' },
]

// ====== Atividades: edição (V2) ======
const editTasksDialog = ref(false)
const editableTasks = ref([])

const getDefaultTasks = () => [
  { label: 'Tomar remédio', value: 'remedio' },
  { label: 'Fazer atividade física', value: 'atividade' },
  { label: 'Estudar ou ler', value: 'estudo' },
  { label: 'Praticar relaxamento', value: 'relaxar' },
  { label: 'Ajudar em casa', value: 'casa' },
]

const openEditTasks = () => {
  const saved = JSON.parse(localStorage.getItem('activityTasks')) || getDefaultTasks()
  editableTasks.value = JSON.parse(JSON.stringify(saved))
  editTasksDialog.value = true
}
const addTask = () => {
  editableTasks.value.push({ label: '', value: `task_${Date.now()}` })
}
const removeTask = (index) => {
  editableTasks.value.splice(index, 1)
}
const restoreDefaultTasks = () => {
  editableTasks.value = getDefaultTasks()
}

const saveTasks = () => {
  // remove vazios
  const cleaned = editableTasks.value
    .map((t) => ({ label: (t.label || '').trim(), value: t.value || `task_${Date.now()}` }))
    .filter((t) => t.label.length > 0)

  localStorage.setItem('activityTasks', JSON.stringify(cleaned))

  // aplica imediatamente no catálogo atual
  const activities = dailyData.value.find((i) => i.title === 'Atividades')
  if (activities) {
    const validValues = new Set(cleaned.map((t) => t.value))
    // mantém marcações apenas para tarefas que ainda existem
    activities.selectedOptions = activities.selectedOptions.filter((v) => validValues.has(v))
    activities.options = cleaned
    updateScore(activities)
    saveCurrentDay()
  }

  editTasksDialog.value = false
  $q.notify({
    type: 'positive',
    message: 'Tarefas atualizadas com sucesso!',
    position: 'top',
    icon: 'check_circle',
  })
}

// Base fixa dos cards (inclui Atividades antes de tudo)
const baseDailyData = [
  {
    title: 'Atividades',
    description: 'Tarefas do dia para acompanhar sua rotina',
    score: 0,
    color: '#F5F5F5',
    visible: true,
    expanded: false,
    selectedOptions: [],
    // Multimídia:
    note: '',
    uploads: [], // [{id,name,type,dataUrl,createdAt}]
    pictograms: [], // ['rotina','game',...]
    options: getDefaultTasks(), // será sobrescrito por storage em getGlobalCatalog()
  },
  {
    title: 'Sintomas',
    description: 'Selecione como se sentiu hoje',
    score: 0,
    color: '#F5F5F5',
    visible: true,
    expanded: false,
    selectedOptions: [],
    options: [
      { label: 'Dor de cabeça', value: 'dor', isPositive: false },
      { label: 'Cansaço', value: 'cansaco', isPositive: false },
      { label: 'Ansiedade', value: 'ansiedade', isPositive: false },
      { label: 'Enjoo', value: 'enjoo', isPositive: false },
      { label: 'Agitado', value: 'agitado', isPositive: false },
      { label: 'Agressividade', value: 'agressividade', isPositive: false },
    ],
  },
  {
    title: 'Humor',
    description: 'Como está se sentindo hoje?',
    score: 0,
    color: '#F5F5F5',
    visible: true,
    expanded: false,
    selectedOptions: [],
    options: [
      { label: '😄', value: 5 },
      { label: '🙂', value: 4 },
      { label: '😐', value: 3 },
      { label: '😞', value: 2 },
      { label: '😢', value: 1 },
    ],
  },
  {
    title: 'Sono',
    description: 'Quantas horas dormiu?',
    score: 0,
    color: '#F5F5F5',
    visible: true,
    expanded: false,
    selectedOptions: [],
    options: [
      { label: '04:00', value: 4 },
      { label: '05:00', value: 5 },
      { label: '06:00', value: 6 },
      { label: '07:00', value: 7 },
      { label: '08:00', value: 8 },
      { label: '09:00', value: 9 },
      { label: '10:00', value: 10 },
      { label: '12:00', value: 12 },
    ],
  },
  {
    title: 'Medicação',
    description: 'Como foi a medicação hoje?',
    score: 0,
    color: '#F5F5F5',
    visible: true,
    expanded: false,
    selectedOptions: [],
    options: [
      { label: 'Todas', value: 'todas', isPositive: true },
      { label: 'Metade', value: 'metade', isPositive: false },
      { label: 'Nenhuma', value: 'nenhuma', isPositive: false },
    ],
  },
  {
    title: 'Alimentação',
    description: 'Como foi a alimentação?',
    score: 0,
    color: '#F5F5F5',
    visible: true,
    expanded: false,
    selectedOptions: [],
    options: [
      { label: 'Saudável', value: 'saudavel', isPositive: true },
      { label: 'Normal', value: 'normal' },
      { label: 'Fast Food', value: 'fastfood', isPositive: false },
    ],
  },
]

// Catálogo global = base fixa + cards custom
const getGlobalCatalog = () => {
  const currentUserEmail = localStorage.getItem('email')

  // 1) Clona base
  const base = structuredClone(baseDailyData)

  // 2) Sobrescreve opções do card "Atividades" com o que estiver salvo
  const savedTasks = JSON.parse(localStorage.getItem('activityTasks'))
  if (Array.isArray(savedTasks) && savedTasks.length) {
    const idx = base.findIndex((c) => c.title === 'Atividades')
    if (idx > -1) base[idx].options = savedTasks
  }

  // 3) Normaliza e filtra cards custom apenas do usuário logado
  const allCustomCards = JSON.parse(localStorage.getItem('customDailyCards')) || []
  const custom = allCustomCards.filter((c) => !c.ownerEmail || c.ownerEmail === currentUserEmail)

  const normalized = custom.map((c) => ({
    ...c,
    expanded: false,
    visible: c.visible ?? true,
    score: c.score ?? 0,
    color: c.color ?? '#F5F5F5',
    selectedOptions: Array.isArray(c.selectedOptions)
      ? c.selectedOptions.map((v) => (typeof v === 'string' && !isNaN(Number(v)) ? Number(v) : v))
      : [],
    options: (c.options || []).map((o) => ({
      label: o.label,
      value: o.value,
      numericValue:
        typeof o.numericValue === 'number'
          ? o.numericValue
          : (() => {
              const match = String(o.value).match(/^(\d+)/)
              return match ? Number(match[1]) : 3
            })(),
      isPositive: typeof o.isPositive === 'boolean' ? o.isPositive : undefined,
    })),
  }))

  return structuredClone([...base, ...normalized])
}

const dailyData = ref(getGlobalCatalog())

// Interações dos cards
const toggleCard = (item) => (item.expanded = !item.expanded)

const isFixedSingleSelect = (title) =>
  title === 'Humor' || title === 'Sono' || title === 'Alimentação'

const toggleOption = (item, option) => {
  const val =
    typeof option.value === 'string' && !isNaN(Number(option.value))
      ? Number(option.value)
      : option.value

  const single = isFixedSingleSelect(item.title) // apenas fixos são single

  if (single) {
    item.selectedOptions = [val]
  } else {
    const idx = item.selectedOptions.findIndex((v) => v === val)
    if (idx > -1) item.selectedOptions.splice(idx, 1)
    else item.selectedOptions.push(val)
  }

  updateScore(item)
  saveCurrentDay()
}

// Pontuação + cor
const colorMap = { 5: '#C8E6C9', 4: '#DCEDC8', 3: '#FFF9C4', 2: '#FFE0B2', 1: '#FFCDD2' }

const scoreCustom = (item) => {
  const numericValues = item.selectedOptions
    .map((v) => {
      const opt = item.options.find((o) => o.value === v)
      return opt ? Number(opt.numericValue || opt.value) : NaN
    })
    .filter((v) => Number.isFinite(v) && v >= 1 && v <= 5)

  if (numericValues.length > 0) {
    const avg = numericValues.reduce((a, b) => a + b, 0) / numericValues.length
    return Math.min(5, Math.max(1, Math.round(avg)))
  }

  // compat flags antigas (isPositive)
  const set = new Set(item.selectedOptions.map((v) => String(v)))
  let pos = 0,
    neg = 0
  item.options.forEach((o) => {
    const key = String(o.value)
    if (set.has(key)) {
      if (o.isPositive === true) pos++
      else if (o.isPositive === false) neg++
    }
  })
  const total = pos + neg
  if (total === 0) return 3
  const ratio = (pos - neg) / total
  const score = Math.round(((ratio + 1) / 2) * 4 + 1)
  return Math.min(5, Math.max(1, score))
}

const updateScore = (item) => {
  let score = 3
  switch (item.title) {
    case 'Atividades': {
      const total = item.options.length
      const done = item.selectedOptions.length
      const progress = total ? done / total : 0
      if (done === 0) score = 1
      else if (progress < 0.5) score = 2
      else if (progress < 1) score = 3
      else score = 5
      break
    }
    case 'Humor': {
      score = parseInt(item.selectedOptions[0]) || 0
      break
    }
    case 'Sintomas': {
      const c = item.selectedOptions.length
      score = c === 0 ? 5 : c <= 2 ? 4 : c <= 4 ? 3 : c <= 5 ? 2 : 1
      break
    }
    case 'Sono': {
      const v = parseInt(item.selectedOptions[0], 10)
      if (v >= 8) score = 5
      else if (v >= 7 && v <= 9) score = 4
      else if (v === 6) score = 3
      else if (v === 5) score = 2
      else score = 1
      break
    }
    case 'Medicação': {
      if (item.selectedOptions.includes('todas')) score = 5
      else if (item.selectedOptions.includes('metade')) score = 3
      else if (item.selectedOptions.includes('nenhuma')) score = 1
      else score = 2
      break
    }
    case 'Alimentação': {
      const v = item.selectedOptions[0]
      score = v === 'saudavel' ? 5 : v === 'normal' ? 3 : 1
      break
    }
    default: {
      const selected = item.options.find((o) => o.value === item.selectedOptions[0])
      if (selected && selected.numericValue) score = selected.numericValue
      else score = scoreCustom(item)
    }
  }

  item.score = score
  item.color = colorMap[score] || '#F5F5F5'
}

const showPosNegBadge = (item, option) =>
  typeof option.isPositive === 'boolean' && !isFixedSingleSelect(item.title)

// ===== Registro multimodal helpers =====
const persistAndRefresh = (item) => {
  // garante propriedades no objeto
  if (item.title === 'Atividades') {
    if (!Array.isArray(item.uploads)) item.uploads = []
    if (!Array.isArray(item.pictograms)) item.pictograms = []
    if (typeof item.note !== 'string') item.note = ''
  }
  saveCurrentDay()
}

const handleUpload = async (item, files) => {
  if (!files || !files.length) return
  if (!Array.isArray(item.uploads)) item.uploads = []

  // Converte todos em dataURL e salva
  for (const f of files) {
    const dataUrl = await fileToDataUrl(f)
    item.uploads.push({
      id: `${Date.now()}_${Math.random().toString(36).slice(2)}`,
      name: f.name,
      type: f.type || '',
      dataUrl,
      createdAt: new Date().toISOString(),
    })
  }
  persistAndRefresh(item)
  $q.notify({ type: 'positive', message: 'Anexos adicionados.', position: 'top' })
}

const removeUpload = (item, index) => {
  if (!Array.isArray(item.uploads)) return
  item.uploads.splice(index, 1)
  persistAndRefresh(item)
}

const fileToDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = (e) => reject(e)
    reader.readAsDataURL(file)
  })

const togglePictogram = (item, value) => {
  if (!Array.isArray(item.pictograms)) item.pictograms = []
  const idx = item.pictograms.indexOf(value)
  if (idx > -1) item.pictograms.splice(idx, 1)
  else item.pictograms.push(value)
  persistAndRefresh(item)
}

// Voz
const toggleVoice = (item) => {
  if (!speechSupported) return
  if (isRecording.value) {
    recognition.stop()
  } else {
    try {
      recognition.start()
    } catch (err) {
      // browsers podem lançar se chamar duas vezes
      console.warn('Erro ao iniciar reconhecimento:', err)
    }
  }

  recognition.onstart = () => {
    isRecording.value = true
    $q.notify({ type: 'info', message: 'Gravando... fale agora.', position: 'top' })
  }
  recognition.onerror = () => {
    isRecording.value = false
    $q.notify({ type: 'negative', message: 'Falha no microfone/voz.', position: 'top' })
  }
  recognition.onend = () => {
    isRecording.value = false
  }
  recognition.onresult = (event) => {
    const transcript = event.results?.[0]?.[0]?.transcript || ''
    if (transcript) {
      item.note = (item.note || '').trim()
        ? `${item.note}\n\n[🎤] ${transcript}`
        : `[🎤] ${transcript}`
      persistAndRefresh(item)
      $q.notify({
        type: 'positive',
        message: 'Transcrição adicionada ao comentário.',
        position: 'top',
      })
    }
  }
}

// Persistência por dia (mantendo catálogo global)
const saveCurrentDay = () => {
  const key = selectedDate.value.format('YYYY-MM-DD')
  diaryByDate.value[key] = JSON.parse(JSON.stringify(dailyData.value))
  localStorage.setItem('diaryData', JSON.stringify(diaryByDate.value))
}

const loadCurrentDay = () => {
  const catalog = getGlobalCatalog()

  const key = selectedDate.value.format('YYYY-MM-DD')
  const saved = diaryByDate.value[key]

  if (saved) {
    catalog.forEach((baseItem) => {
      const found = saved.find((s) => s.title === baseItem.title)
      if (found) Object.assign(baseItem, found)
    })
  }

  catalog.forEach((i) => (i.expanded = false))
  dailyData.value = catalog
}

// Customizações e metas
const isCustomCard = (title) =>
  (JSON.parse(localStorage.getItem('customDailyCards')) || []).some((c) => c.title === title)

const isCustomGoal = (title) =>
  (JSON.parse(localStorage.getItem('goals')) || []).some((g) => g.title === title)

const deleteCustomGoal = (title) => {
  const updatedGoals = (JSON.parse(localStorage.getItem('goals')) || []).filter(
    (g) => g.title !== title,
  )
  localStorage.setItem('goals', JSON.stringify(updatedGoals))
  goals.value = goals.value.filter((g) => g.title !== title)

  const updatedCards = (JSON.parse(localStorage.getItem('customDailyCards')) || []).filter(
    (c) => c.title !== title,
  )
  localStorage.setItem('customDailyCards', JSON.stringify(updatedCards))

  dailyData.value = getGlobalCatalog()
  saveCurrentDay()

  $q.notify({
    type: 'positive',
    message: `Meta e card "${title}" excluídos com sucesso.`,
    position: 'top',
    timeout: 2000,
    icon: 'check_circle',
  })
}

const deleteCustomCard = (title) => {
  const updatedCards = (JSON.parse(localStorage.getItem('customDailyCards')) || []).filter(
    (c) => c.title !== title,
  )
  localStorage.setItem('customDailyCards', JSON.stringify(updatedCards))

  const updatedGoals = (JSON.parse(localStorage.getItem('goals')) || []).filter(
    (g) => g.title !== title,
  )
  localStorage.setItem('goals', JSON.stringify(updatedGoals))
  goals.value = goals.value.filter((g) => g.title !== title)

  dailyData.value = getGlobalCatalog()
  saveCurrentDay()

  $q.notify({
    type: 'positive',
    message: `Card e meta "${title}" excluídos com sucesso.`,
    position: 'top',
    timeout: 2000,
    icon: 'check_circle',
  })
}

// Semana (DOM → SÁB)
const getWeekDays = (baseDate) => {
  const start = baseDate.startOf('week') // domingo
  const diasPt = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB']
  return Array.from({ length: 7 }).map((_, i) => {
    const d = start.add(i, 'day')
    return {
      label: diasPt[i],
      date: d.date(),
      fullDate: d,
      selected: d.isSame(selectedDate.value, 'day'),
    }
  })
}

const weekLabel = computed(() => {
  const days = getWeekDays(currentDate.value)
  const start = days[0]?.fullDate.format('DD/MM')
  const end = days[6]?.fullDate.format('DD/MM')
  return start && end ? `${start} - ${end}` : ''
})

const visibleDailyData = computed(() => dailyData.value.filter((i) => i.visible))

const nextWeek = () => {
  currentDate.value = currentDate.value.add(1, 'week')
  weekDays.value = getWeekDays(currentDate.value)
}
const previousWeek = () => {
  currentDate.value = currentDate.value.subtract(1, 'week')
  weekDays.value = getWeekDays(currentDate.value)
}
const selectDay = (day) => {
  selectedDate.value = day.fullDate
  weekDays.value = getWeekDays(currentDate.value)
  loadCurrentDay()
}
const toggleGoals = () => (showGoals.value = !showGoals.value)

// Gráfico de Humor
const getMoodColor = (score) =>
  ({ 1: '#FFCDD2', 2: '#FFE0B2', 3: '#FFF9C4', 4: '#C8E6C9', 5: '#A5D6A7' })[score] || '#E0E0E0'

const chartData = computed(() => {
  const days = getWeekDays(currentDate.value)
  return {
    labels: days.map((d) => d.label),
    datasets: [
      {
        data: days.map((day) => {
          const key = day.fullDate.format('YYYY-MM-DD')
          const saved = diaryByDate.value[key]
          const score = saved?.find((i) => i.title === 'Humor')?.score || 0
          return score
        }),
        backgroundColor: days.map((day) => {
          const key = day.fullDate.format('YYYY-MM-DD')
          const saved = diaryByDate.value[key]
          const score = saved?.find((i) => i.title === 'Humor')?.score || 0
          return getMoodColor(score)
        }),
        borderRadius: 10,
      },
    ],
  }
})

const chartOptions = {
  responsive: true,
  plugins: { legend: { display: false }, tooltip: { enabled: true } },
  scales: {
    y: { min: 0, max: 5, ticks: { stepSize: 1 } },
    x: { grid: { display: false } },
  },
}

// Helpers de leitura do dia
function getSavedDay(dateObj) {
  const key = dateObj.format('YYYY-MM-DD')
  return diaryByDate.value[key] || null
}

// Resumos (inclui customs dinamicamente)
const summaries = computed(() => {
  const days = getWeekDays(currentDate.value)
  const avg = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0)

  // Humor
  const humorScores = days
    .map((d) => getSavedDay(d.fullDate)?.find((i) => i.title === 'Humor')?.score ?? 0)
    .filter((v) => v > 0)
  const humorAvg = avg(humorScores)
  const humorNote =
    humorAvg >= 4.5
      ? 'Humor excelente na semana.'
      : humorAvg >= 3.5
        ? 'Humor estável/positivo.'
        : humorAvg > 0
          ? 'Humor oscilou para baixo.'
          : 'Sem registros de humor.'

  // Sono (horas)
  const sonoHours = days
    .map((d) => {
      const item = getSavedDay(d.fullDate)?.find((i) => i.title === 'Sono')
      const val = item?.selectedOptions?.[0]
      return typeof val === 'number' ? val : parseInt(val, 10)
    })
    .filter((v) => !Number.isNaN(v) && v > 0)
  const sonoAvg = avg(sonoHours)
  const sonoNote =
    sonoAvg >= 8
      ? 'Ótima média de sono.'
      : sonoAvg >= 7
        ? 'Sono adequado.'
        : sonoAvg > 0
          ? 'Sono abaixo do ideal.'
          : 'Sem registros de sono.'

  // Alimentação
  const alimScores = days
    .map((d) => getSavedDay(d.fullDate)?.find((i) => i.title === 'Alimentação')?.score ?? 0)
    .filter((v) => v > 0)
  const alimAvg = avg(alimScores)
  const alimNote =
    alimAvg >= 4.5
      ? 'Alimentação muito saudável.'
      : alimAvg >= 3.5
        ? 'Alimentação ok na maior parte do tempo.'
        : alimAvg > 0
          ? 'Atenção à qualidade das refeições.'
          : 'Sem registros de alimentação.'

  // Medicação
  const medScores = days
    .map((d) => getSavedDay(d.fullDate)?.find((i) => i.title === 'Medicação')?.score ?? 0)
    .filter((v) => v > 0)
  const medAvg = avg(medScores)
  const medNote =
    medAvg >= 4.5
      ? 'Adesão ótima à medicação.'
      : medAvg >= 3.0
        ? 'Adesão parcial.'
        : medAvg > 0
          ? 'Baixa adesão à medicação.'
          : 'Sem registros de medicação.'

  // CUSTOM CARDS (todos os títulos do catálogo custom atual)
  const customCatalog = JSON.parse(localStorage.getItem('customDailyCards')) || []
  const customCards = customCatalog.map((c) => {
    const scores = days
      .map((d) => getSavedDay(d.fullDate)?.find((i) => i.title === c.title)?.score ?? 0)
      .filter((v) => v > 0)
    const a = avg(scores) || 0
    const note =
      a >= 4.5
        ? 'Muito bom.'
        : a >= 3.5
          ? 'Bom.'
          : a > 0
            ? 'Atenção aos registros.'
            : 'Sem registros.'
    return { title: c.title, avg: a, note }
  })

  return {
    humor: { avg: humorAvg || 0, note: humorNote },
    sono: { avg: sonoAvg || 0, note: sonoNote },
    alimentacao: { avg: alimAvg || 0, note: alimNote },
    medicacao: { avg: medAvg || 0, note: medNote },
    customCards,
  }
})

// Exportar PDF (gráfico + texto)
const exportAreaRef = ref(null)
const exportWeeklyPdf = async () => {
  try {
    await nextTick()
    const el = exportAreaRef.value
    if (!el) return

    const scale = Math.min(window.devicePixelRatio || 1, 2)
    const canvas = await html2canvas(el, {
      backgroundColor: '#ffffff',
      scale,
      useCORS: true,
      windowWidth: document.documentElement.scrollWidth,
      windowHeight: document.documentElement.scrollHeight,
    })
    const imgData = canvas.toDataURL('image/png')

    const pdf = new jsPDF('p', 'mm', 'a4')
    const pageWidth = pdf.internal.pageSize.getWidth()
    const pageHeight = pdf.internal.pageSize.getHeight()
    const imgWidth = pageWidth - 20
    const imgHeight = (canvas.height * imgWidth) / canvas.width

    if (imgHeight <= pageHeight - 20) {
      pdf.addImage(imgData, 'PNG', 10, 10, imgWidth, imgHeight, undefined, 'FAST')
    } else {
      let remainingHeight = imgHeight
      const pageImgHeight = pageHeight - 20
      while (remainingHeight > 0) {
        pdf.addImage(imgData, 'PNG', 10, 10, imgWidth, imgHeight, undefined, 'FAST')
        remainingHeight -= pageImgHeight
        if (remainingHeight > 0) pdf.addPage()
      }
    }

    pdf.save(`Diario_Resumo_Semanal_${weekLabel.value.replace(/\s+/g, '')}.pdf`)
  } catch (e) {
    console.error('Erro ao exportar PDF:', e)
  }
}

// Inicialização
onMounted(() => {
  weekDays.value = getWeekDays(currentDate.value)

  // carrega diário salvo
  const saved = localStorage.getItem('diaryData')
  if (saved) diaryByDate.value = JSON.parse(saved)

  // metas: fixas + do usuário
  const defaultGoals = [
    { title: 'Sintomas', description: 'Nada' },
    { title: 'Humor', description: 'Feliz' },
    { title: 'Sono', description: '08:00' },
    { title: 'Medicação', description: 'Todas' },
    { title: 'Alimentação', description: 'Saudável' },
  ]
  const currentUserEmail = localStorage.getItem('email')
  const allGoals = JSON.parse(localStorage.getItem('goals')) || []

  const userGoals = allGoals.filter((g) => !g.ownerEmail || g.ownerEmail === currentUserEmail)

  goals.value = [...defaultGoals, ...userGoals]

  // monta catálogo global e carrega o dia
  dailyData.value = getGlobalCatalog()
  loadCurrentDay()
})

// atualiza dias ao trocar semana
watch(currentDate, () => {
  weekDays.value = getWeekDays(currentDate.value)
})
</script>

<style scoped>
.text-dark {
  color: #333;
}
.card-rounded {
  border-radius: 12px;
  margin-bottom: 24px;
}
.metas-card {
  background-color: #c8e6c9 !important;
  border-radius: 12px;
  margin-bottom: 20px;
}
.q-mb-md {
  margin-bottom: 40px !important;
}
.q-mt-lg {
  margin-top: 20px !important;
  margin-bottom: 25px !important;
}
.q-mt-xs {
  margin-top: 4px !important;
}
.q-mb-lg {
  margin-bottom: 30px !important;
}
.rounded-borders {
  border-radius: 10px;
}
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Pictogramas em 2 linhas (5 colunas) */
.pictogram-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  grid-auto-rows: 64px;
  gap: 8px;
}
.pictogram-btn {
  width: 100%;
  height: 64px;
  background: #f7f7f7;
  border-radius: 10px;
  border: 1px solid #e0e0e0;
  padding: 4px;
  display: grid;
  grid-template-rows: 1fr auto;
  align-items: center;
  justify-items: center;
  cursor: pointer;
}
.pictogram-btn.active {
  outline: 2px solid #1976d2;
  background: #e3f2fd;
}

/* Uploads em 2 linhas (grid responsivo) */
.uploads-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 10px;
}
/* Corrige enquadramento e overflow do uploader */
.q-uploader {
  width: 100%;
  max-width: 100%;
  border-radius: 10px;
  overflow: hidden;
  box-sizing: border-box;
}

/* Evita “vazamento” da área de upload */
.q-uploader__list {
  border-top: 1px solid #e0e0e0;
}

/* Garante margens suaves e centralização */
.q-pa-sm > .q-uploader,
.q-mt-md > .q-uploader {
  margin-top: 6px;
  margin-bottom: 10px;
}

/* Melhora aparência do dropzone (zona azul) */
.q-uploader__header {
  border-bottom: none;
  border-radius: 10px 10px 0 0;
  background-color: #e3f2fd !important;
}

/* Ajuste visual para manter a coerência com o card */
.q-uploader__list.scroll {
  max-height: 140px;
  overflow-y: auto;
  padding: 6px;
  background-color: #fafafa;
  border-radius: 0 0 10px 10px;
}

.upload-card {
  background: #fff;
  border: 1px solid #eee;
  border-radius: 10px;
  padding: 6px;
}
.ellipsis {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
</style>
