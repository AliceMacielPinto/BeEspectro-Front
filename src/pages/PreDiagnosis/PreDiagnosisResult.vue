<template>
  <q-page padding>
    <!-- Voltar -->
    <q-btn
      flat
      dense
      color="black"
      icon="arrow_back"
      label="Voltar"
      no-caps
      class="q-mb-md"
      @click="$router.push({ name: 'pre-intro' })"
    />

    <h5 class="text-primary text-bold q-mb-lg text-center">PRÉ-DIAGNÓSTICO — RESULTADO</h5>

    <q-card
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
          color="primary"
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

      <!-- Recomendações -->
      <div v-if="result.recommendations?.length" class="q-mt-xl">
        <div class="text-h6 text-bold q-mb-sm text-primary">Recomendações</div>
        <div v-for="(r, i) in result.recommendations" :key="i" class="q-mb-md">
          <div class="text-subtitle1 text-bold">{{ r.title }}</div>
          <div class="text-body1 q-mb-xs">{{ r.body }}</div>
          <q-btn
            v-if="r.linkUrl"
            flat
            no-caps
            icon="link"
            color="primary"
            :label="r.linkLabel || 'Saiba mais'"
            :href="r.linkUrl"
            target="_blank"
          />
        </div>
      </div>

      <!-- Recursos úteis -->
      <div v-if="result.resources?.length" class="q-mt-xl">
        <div class="text-h6 text-bold q-mb-sm text-primary">Recursos úteis</div>
        <div v-for="(res, i) in result.resources" :key="i" class="q-mb-md">
          <div class="text-subtitle1 text-bold">{{ res.title }}</div>
          <div class="text-body1 q-mb-xs">{{ res.description }}</div>
          <q-btn
            flat
            no-caps
            color="primary"
            icon="open_in_new"
            label="Acessar"
            :href="res.url"
            target="_blank"
          />
        </div>
      </div>

      <!-- Ações -->
      <q-separator class="q-my-lg" />
      <div class="row q-gutter-sm justify-center">
        <q-btn
          no-caps
          color="primary"
          unelevated
          text-color="white"
          icon="picture_as_pdf"
          label="Exportar PDF"
          @click="exportPdf"
        />
        <q-btn
          no-caps
          color="primary"
          unelevated
          text-color="white"
          icon="share"
          label="Compartilhar"
          @click="share"
        />
        <q-btn
          no-caps
          color="primary"
          unelevated
          text-color="white"
          icon="medical_information"
          label="Encontrar profissionais"
          @click="goProfessionals"
        />
        <q-btn
          no-caps
          color="primary"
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
        informações em <u>www.mchatscreen.com</u>.
      </div>
    </q-card>

    <!-- Erro -->
    <div v-if="errorMsg" class="text-negative q-mt-md">{{ errorMsg }}</div>

    <!-- Skeleton -->
    <q-skeleton v-if="loading" type="rect" height="160px" />
  </q-page>
</template>

<script setup>
import { onMounted, ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import PreDiagnosisService from 'src/services/PreDiagnosisService'

// Estado
const route = useRoute()
const router = useRouter()
const $q = useQuasar()

const loading = ref(false)
const errorMsg = ref('')

// Estrutura do resultado exibido
const result = ref({
  id: null,
  createdAt: null,
  score: null,
  level: null, // ← vem do back
  guidance: '', // ← vem do back
  recommendations: [],
  resources: [],
})

// Exibição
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

// Guidance: usa só o que vier do back; se vier vazio, fallback genérico (sem regras).
const guidanceText = computed(() => {
  const g = (result.value.guidance || '').trim()
  if (g) return g
  return 'Triagem concluída. Este resultado não substitui avaliação clínica. Em caso de dúvidas, procure um profissional de saúde.'
})

// Carrega resultado
onMounted(async () => {
  // 1) Veio da navegação pós-submit com payload completo (state)
  const state = route?.state || {}
  if (state?.submitResponse) {
    const r = state.submitResponse
    const scoreVal = r.Score ?? r.score ?? null
    result.value = {
      id: r.Id ?? r.id ?? null,
      createdAt: r.CreatedAt ?? r.createdAt ?? null,
      score: scoreVal,
      level: r.Level ?? r.level ?? null, // ← usar do back
      guidance: r.Guidance ?? r.guidance ?? '', // ← usar do back
      recommendations: r.Recommendations ?? r.recommendations ?? [],
      resources: r.Resources ?? r.resources ?? [],
    }
    return
  }

  // 2) Aberto direto pela URL: busca no /my/{id}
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
      level: data.Level ?? data.level ?? null, // ← usar do back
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

// Ações
function exportPdf() {
  window.print()
}

async function share() {
  const text = `Resultado do Pré-Diagnóstico
Pontuação: ${hasScore.value ? result.value.score : '-'} • Nível: ${result.value.level ?? '-'}
${guidanceText.value ?? ''}`
  if (navigator.share) {
    try {
      await navigator.share({ title: 'Pré-Diagnóstico', text })
    } catch (err) {
      console.warn('Compartilhamento cancelado ou não suportado:', err)
    }
  } else {
    await navigator.clipboard.writeText(text)
    $q.notify({ type: 'positive', message: 'Resumo copiado para a área de transferência.' })
  }
}

function goProfessionals() {
  router.push({ path: '/professionals' })
}
</script>

<style scoped>
.legal-footer {
  line-height: 1.45;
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
