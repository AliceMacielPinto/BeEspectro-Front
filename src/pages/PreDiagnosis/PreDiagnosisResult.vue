<template>
  <q-page padding>
    <!-- Voltar (não imprime) -->
    <q-btn
      flat
      dense
      color="black"
      icon="arrow_back"
      label="Voltar"
      no-caps
      class="no-print"
      @click="$router.push({ name: 'pre-intro' })"
    />

    <!-- Título (não imprime) -->
    <h5 class="text-bold q-mb-lg text-center no-print">PRÉ-DIAGNÓSTICO — RESULTADO</h5>

    <!-- SOMENTE este card deve aparecer no PDF -->
    <q-card
      id="print-result-card"
      flat
      bordered
      class="q-pa-xl q-mb-md bg-grey-1"
      style="max-width: 900px; margin: 0 auto"
    >
      <!-- Cabeçalho principal -->
      <div class="text-center q-mb-lg">
        <div class="text-h4 text-bold text-primary">
          Pontuação:
          <span v-if="hasScore">{{ result.score }}</span>
          <span v-else>-</span>
        </div>

        <q-badge
          v-if="result.level"
          :style="{ backgroundColor: 'var(--system-color)' }"
          class="q-mt-sm text-subtitle1 q-px-md q-py-xs"
          style="font-size: 1.1rem; border-radius: 12px"
        >
          {{ result.level }}
        </q-badge>

        <div class="text-subtitle2 text-grey-7 q-mt-sm">
          Realizado em: {{ formatDate(result.createdAt) }}
        </div>
      </div>

      <!-- Orientação / Guidance -->
      <div
        v-if="guidanceText"
        class="text-body1 q-mt-md q-pa-md bg-white rounded-borders"
        style="line-height: 1.8; font-size: 1.05rem; text-align: justify"
      >
        {{ guidanceText }}
      </div>

      <!-- Ações (não imprime) -->
      <q-separator class="q-my-lg no-print" />
      <div class="row q-gutter-sm justify-center no-print">
        <q-btn
          no-caps
          :style="{ backgroundColor: 'var(--system-color)' }"
          unelevated
          text-color="white"
          icon="picture_as_pdf"
          label="Exportar
PDF"
          @click="exportPdf"
        />
        <q-btn
          no-caps
          :style="{ backgroundColor: 'var(--system-color)' }"
          unelevated
          text-color="white"
          icon="share"
          label="Compartilhar"
          @click="share"
        />
        <q-btn
          no-caps
          :style="{ backgroundColor: 'var(--system-color)' }"
          unelevated
          text-color="white"
          icon="medical_information"
          label="Encontrar profissionais"
          @click="goProfessionals"
        />
        <q-btn
          no-caps
          :style="{ backgroundColor: 'var(--system-color)' }"
          unelevated
          text-color="white"
          icon="history"
          label="Ver histórico"
          @click="$router.push({ name: 'pre-history' })"
        />
      </div>

      <!-- Aviso clínico -->
      <div class="text-caption text-grey-7 q-mt-lg text-center">
        * Este resultado é uma triagem baseada em evidências e <b>não substitui</b> avaliação
        clínica profissional.
      </div>

      <!-- Rodapé legal -->
      <q-separator class="q-my-md" />
      <div class="text-caption text-grey-7 legal-footer text-center">
        <b
          >Baseado no M-CHAT-R/F (Modified Checklist for Autism in Toddlers, Revised, with
          Follow-Up)</b
        ><br />
        © 2009 <b>Diana Robins, Deborah Fein &amp; Marianne Barton</b>. Usado com permissão para
        fins <b>educacionais e de triagem</b>. O M-CHAT-R/F é uma ferramenta de triagem e
        <b>não substitui avaliação clínica profissional</b>. Todos os direitos reservados. Mais
        informações em
        <a href="https://www.mchatscreen.com" target="_blank" rel="noopener">www.mchatscreen.com</a
        >.
      </div>
    </q-card>

    <!-- Erro -->
    <div v-if="errorMsg" class="text-negative q-mt-md no-print">{{ errorMsg }}</div>

    <!-- Skeleton -->
    <q-skeleton v-if="loading" type="rect" height="160px" class="no-print" />
  </q-page>
</template>

<script setup>
import { onMounted, ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import PreDiagnosisService from 'src/services/PreDiagnosisService'

const route = useRoute()
const router = useRouter()
const $q = useQuasar()

const loading = ref(false)
const errorMsg = ref('')

const result = ref({
  id: null,
  createdAt: null,
  score: null,
  level: null,
  guidance: '',
  recommendations: [],
  resources: [],
})

const hasScore = computed(
  () =>
    result.value.score !== null && result.value.score !== undefined && result.value.score !== '',
)

function formatDate(iso) {
  if (!iso) return '-'
  try {
    const date = new Date(iso)
    if (isNaN(date)) return '-'
    return date.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return '-'
  }
}

const guidanceText = computed(() => {
  const g = (result.value.guidance || '').trim()
  if (g) return g
  return 'Triagem concluída. Este resultado não substitui avaliação clínica. Em caso de dúvidas, procure um profissional de saúde.'
})

onMounted(async () => {
  const state = route?.state || {}
  if (state?.submitResponse) {
    const r = state.submitResponse
    const scoreVal = r.Score ?? r.score ?? null
    result.value = {
      id: r.Id ?? r.id ?? null,
      createdAt: r.CreatedAt ?? r.createdAt ?? null,
      score: scoreVal,
      level: r.Level ?? r.level ?? null,
      guidance: r.Guidance ?? r.guidance ?? '',
      recommendations: r.Recommendations ?? r.recommendations ?? [],
      resources: r.Resources ?? r.resources ?? [],
    }
    return
  }

  const id = route.params.id
  if (!id) return
  loading.value = true
  try {
    const userEmail = localStorage.getItem('userEmail') || null
    const { data } = await PreDiagnosisService.GetMySubmissionById(id, userEmail)
    const score = data.ScoreYes ?? data.Score ?? data.score ?? data.scoreYes ?? null

    result.value = {
      id: data.Id ?? data.id ?? null,
      createdAt: data.CreatedAt ?? data.createdAt ?? null,
      score,
      level: data.Level ?? data.level ?? null,
      guidance: data.Guidance ?? data.guidance ?? '',
      recommendations: [],
      resources: [],
    }
  } catch (e) {
    errorMsg.value = e?.response?.data || 'Erro ao carregar resultado.'
    $q.notify({ type: 'negative', message: errorMsg.value })
  } finally {
    loading.value = false
  }
})

function exportPdf() {
  window.print()
}

async function share() {
  const text = `Resultado do Pré-Diagnóstico
Pontuação: ${hasScore.value ? result.value.score : '-'} •
Nível: ${result.value.level ?? '-'}
${guidanceText.value ?? ''}`

  if (navigator.share) {
    try {
      await navigator.share({ title: 'Pré-Diagnóstico', text })
      return
    } catch (err) {
      console.warn('Compartilhamento nativo indisponível/recusado:', err)
    }
  }
  const whatsappUrl = 'https://wa.me/?text=' + encodeURIComponent(text)
  const win = window.open(whatsappUrl, '_blank')
  if (!win) {
    try {
      await navigator.clipboard.writeText(text)
      $q.notify({ type: 'positive', message: 'Resumo copiado. Abra o WhatsApp e cole a mensagem.' })
    } catch {
      $q.notify({ type: 'warning', message: 'Não foi possível compartilhar automaticamente.' })
    }
  }
}

function goProfessionals() {
  router.push({ path: '/professionals' })
}
</script>

<!-- estilos do componente -->
<style scoped>
.legal-footer {
  line-height: 1.45;
  max-width: 720px;
  margin: 0 auto;
  text-align: center;
}
.text-h4 {
  font-size: 2.2rem;
}
.text-body1 {
  font-size: 1.05rem;
}
.q-card {
  border-radius: 12px;
}
</style>

<!-- regras GLOBAIS para impressão (sem scoped) -->
<style>
@media print {
  /* Esconde todo o layout global do Quasar */
  .q-layout__drawer,
  .q-drawer,
  .q-header,
  .q-footer,
  .q-page-sticky,
  .q-toolbar,
  .q-scrollarea,
  .q-scrollarea__container {
    display: none !important;
  }

  /* Esconde elementos marcados como no-print (botões,
ícones, título etc.) */
  .no-print,
  .no-print * {
    display: none !important;
  }

  /* Esconde tudo por padrão */
  #q-app,
  #q-app * {
    visibility: hidden !important;
  }

  /* Mostra só o card */
  #print-result-card,
  #print-result-card * {
    visibility: visible !important;
  }

  /* Faz o card ocupar toda a página */
  #print-result-card {
    position: fixed !important;
    inset: 0 !important;
    margin: auto !important;
    width: 100% !important;
    height: 100% !important;
    background: #fff !important;
    border: 0 !important;
    box-shadow: none !important;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }

  #print-result-card .q-card__section,
  #print-result-card .q-pa-xl {
    height: auto !important;
  }

  #print-result-card,
  #print-result-card * {
    page-break-inside: avoid;
    break-inside: avoid;
  }

  @page {
    size: A4;
    margin: 0;
  }
}
</style>
