<template>
  <q-page class="bg-grey-2">
    <!-- Cabeçalho -->
    <div class="page-header q-pa-md">
      <q-btn
        flat
        dense
        color="black"
        icon="arrow_back"
        label="Voltar"
        no-caps
        @click="$router.push({ name: 'pre-intro' })"
      />
      <div class="header-right">
        <div class="text-weight-bold">PRÉ-DIAGNÓSTICO</div>
        <div class="text-caption">{{ answeredCount }} / {{ total }}</div>
        <q-linear-progress :value="progress" rounded class="q-mt-xs" />
      </div>
    </div>

    <!-- Conteúdo -->
    <div class="container q-pb-xl">
      <q-banner v-if="loading" class="bg-grey-3 q-mb-md">Carregando perguntas...</q-banner>
      <div v-if="errorMsg" class="text-negative q-mb-md">{{ errorMsg }}</div>

      <q-form
        v-if="!loading && questions.length"
        @submit.prevent="handleSubmit"
        class="q-gutter-lg"
      >
        <q-card
          v-for="q in questions"
          :key="q.id"
          class="qa-card"
          :class="{ unanswered: showErrors && !answers[q.id] }"
          :ref="(el) => (cardRefs[q.id] = el)"
        >
          <div class="qa-row">
            <!-- Texto da pergunta -->
            <div class="qa-text">
              <div class="title-row">
                <q-badge color="blue-2" text-color="primary" class="num-badge" rounded>
                  {{ q.order }}
                </q-badge>
                <div class="qa-title">
                  {{ q.title }}
                </div>
              </div>

              <div v-if="q.helpText" class="qa-help">
                {{ q.helpText }}
              </div>

              <!-- Indicador (mobile) -->
              <div class="q-mt-xs lt-md" v-if="answers[q.id]">
                <q-chip
                  dense
                  square
                  :color="answers[q.id] === 'SIM' ? 'green-2' : 'grey-3'"
                  :text-color="answers[q.id] === 'SIM' ? 'green-9' : 'grey-9'"
                >
                  {{ answers[q.id] === 'SIM' ? 'Respondido: SIM' : 'Respondido: NÃO' }}
                </q-chip>
              </div>
            </div>

            <!-- Ações -->
            <div class="qa-actions">
              <div class="choice-buttons">
                <q-btn
                  class="yn-btn"
                  no-caps
                  :unelevated="answers[q.id] === 'SIM'"
                  :flat="answers[q.id] !== 'SIM'"
                  :color="answers[q.id] === 'SIM' ? 'primary' : 'grey-3'"
                  :text-color="answers[q.id] === 'SIM' ? 'white' : 'dark'"
                  label="SIM"
                  @click="setAnswer(q.id, 'SIM')"
                />
                <q-btn
                  class="yn-btn"
                  no-caps
                  :unelevated="answers[q.id] === 'NAO'"
                  :flat="answers[q.id] !== 'NAO'"
                  :color="answers[q.id] === 'NAO' ? 'primary' : 'grey-3'"
                  :text-color="answers[q.id] === 'NAO' ? 'white' : 'dark'"
                  label="NÃO"
                  @click="setAnswer(q.id, 'NAO')"
                />
              </div>
            </div>
          </div>

          <div v-if="showErrors && !answers[q.id]" class="text-negative text-caption q-mt-xs">
            Responda esta pergunta.
          </div>
        </q-card>

        <div v-if="questions.length === 0" class="text-grey-7">Nenhuma pergunta disponível.</div>
      </q-form>
    </div>

    <!-- Barra fixa de ações -->
    <div class="actions shadow-2">
      <div class="container actions-inner">
        <div class="text-caption text-grey-7">Progresso: {{ answeredCount }} / {{ total }}</div>
        <div class="row q-gutter-sm">
          <q-btn flat no-caps icon="delete_sweep" label="Limpar rascunho" @click="clearDraft" />
          <q-btn outline no-caps icon="save" label="Salvar rascunho" @click="persistDraft" />
          <q-btn
            :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
            no-caps
            icon-right="send"
            label="Enviar"
            :disable="answeredCount < total || submitting"
            :loading="submitting"
            @click="handleSubmit"
          />
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { useRouter } from 'vue-router'
import PreDiagnosisService from 'src/services/PreDiagnosisService'

const $q = useQuasar()
const router = useRouter()

const questions = ref([])
const answers = reactive({})
const loading = ref(false)
const submitting = ref(false)
const errorMsg = ref('')
const showErrors = ref(false)
const cardRefs = reactive({})

const total = computed(() => questions.value.length)
const answeredCount = computed(
  () => questions.value.filter((q) => answers[q.id] === 'SIM' || answers[q.id] === 'NAO').length,
)
const progress = computed(() => (total.value ? answeredCount.value / total.value : 0))

onMounted(loadQuestions)

async function loadQuestions() {
  loading.value = true
  errorMsg.value = ''
  try {
    const { data } = await PreDiagnosisService.GetQuestions('mchat-rf', 'pt-BR')
    const list = (data || []).sort((a, b) => a.order - b.order)
    questions.value = list

    const draft = JSON.parse(localStorage.getItem('mchatDraft') || '{}')
    list.forEach((q) => {
      if (draft[q.id]) answers[q.id] = draft[q.id]
    })
  } catch (e) {
    errorMsg.value = e?.response?.data || 'Erro ao carregar o questionário.'
    $q.notify({ type: 'negative', message: 'Falha ao carregar perguntas.' })
  } finally {
    loading.value = false
  }
}

function persistDraft() {
  localStorage.setItem('mchatDraft', JSON.stringify(answers))
}
function clearDraft() {
  Object.keys(answers).forEach((k) => delete answers[k])
  localStorage.removeItem('mchatDraft')
  $q.notify({ type: 'warning', message: 'Rascunho limpo.' })
}
function firstUnansweredId() {
  const q = questions.value.find((q) => !answers[q.id])
  return q?.id
}
function scrollToQuestion(qid) {
  const el = cardRefs[qid]?.$el || cardRefs[qid]
  if (el?.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'center' })
}
function setAnswer(id, value) {
  answers[id] = value
  persistDraft()
}
async function handleSubmit() {
  showErrors.value = true
  const missing = firstUnansweredId()
  if (missing) {
    $q.notify({ type: 'warning', message: 'Responda todas as perguntas antes de enviar.' })
    scrollToQuestion(missing)
    return
  }

  try {
    submitting.value = true
    const payload = questions.value.map((q) => ({ questionId: q.id, value: answers[q.id] }))
    const userEmail = localStorage.getItem('userEmail') || null

    const { data } = await PreDiagnosisService.Submit(payload, {
      formKey: 'mchat-rf',
      locale: 'pt-BR',
      userEmail,
    })

    localStorage.removeItem('mchatDraft')
    $q.notify({ type: 'positive', message: 'Respostas enviadas!' })
    router.push({ name: 'pre-result', params: { id: data?.id } })
  } catch (e) {
    const msg = e?.response?.data || 'Erro ao enviar respostas.'
    errorMsg.value = msg
    $q.notify({ type: 'negative', message: msg })
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
/* ======= LAYOUT ======= */
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.header-right {
  width: 260px;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 16px;
}

/* ======= CARD ======= */
.qa-card {
  background: #fff;
  border: 1px solid #e9eef3;
  border-radius: 14px;
  padding: 16px 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);
}
.qa-card:hover {
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.08);
}
.unanswered {
  border: 1px dashed #e57373;
}

.qa-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}
.qa-text {
  flex: 1 1 auto;
  padding-right: 8px;
}
.title-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 4px;
}
.num-badge {
  margin-top: 2px;
}
.qa-title {
  font-size: 16px;
  line-height: 1.5;
  color: #1f2937;
}
.qa-help {
  font-size: 13px;
  color: #6b7280;
  margin-top: 2px;
}
.qa-actions {
  flex: 0 0 auto;
  display: flex;
  justify-content: flex-end;
  min-width: 220px;
}

/* ======= BOTÕES COM BORNINHA ======= */
.choice-buttons {
  display: flex;
  gap: 10px;
}
.yn-btn {
  padding: 12px 22px;
  font-weight: 700;
  font-size: 15px;
  border-radius: 50px;
  min-width: 120px;
  transition: all 0.15s ease;
}
.yn-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.08);
}

/* ======= AÇÕES FIXAS ======= */
.actions {
  position: sticky;
  bottom: 0;
  background: white;
  border-top: 1px solid #e0e0e0;
}
.actions-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 8px;
  padding-bottom: 8px;
}

/* ======= RESPONSIVIDADE ======= */
@media (min-width: 1024px) {
  .yn-btn {
    min-width: 140px;
    padding: 14px 26px;
    font-size: 16px;
  }
  .qa-card {
    padding: 20px 24px;
  }
  .qa-actions {
    min-width: 280px;
  }
}

/* MOBILE: botões 50/50 e 100% da largura */
@media (max-width: 599px) {
  .qa-row {
    flex-direction: column;
    align-items: stretch;
  }
  .qa-actions {
    width: 100%;
    justify-content: center;
    margin-top: 12px;
  }
  .choice-buttons {
    width: 100%;
  }
  .yn-btn {
    flex: 1 1 50%;
    min-width: 0;
    padding: 14px 0;
    font-size: 16px;
    border-radius: 50px;
  }
}
</style>
