<template>
  <q-page class="intro-page">
    <!-- Botão Voltar -->
    <div class="back-btn">
      <q-btn flat dense color="black" icon="arrow_back" label="Voltar" no-caps @click="goHome" />
    </div>

    <!-- Conteúdo central -->
    <div class="intro-container">
      <!-- Cabeçalho -->
      <div class="text-center q-mb-md">
        <q-icon name="assignment" size="44px" class="text-primary q-mb-sm" />
        <div class="text-h5 text-primary text-bold">PRÉ-DIAGNÓSTICO</div>
        <div class="text-subtitle2 text-grey-8 q-mt-xs">
          Avaliação inicial baseada no protocolo M-CHAT-R/F
        </div>
      </div>

      <!-- Texto introdutório -->
      <div class="intro-text q-mx-auto q-mb-lg">
        O <b>M-CHAT-R/F</b> é um questionário internacionalmente reconhecido, destinado à
        <b>triagem de possíveis sinais do Transtorno do Espectro Autista (TEA)</b>
        em crianças de 16 a 30 meses.
        <br /><br />
        Ele <b>não substitui o diagnóstico clínico</b>, mas fornece uma orientação inicial e
        recomendações para acompanhamento profissional. Seus dados são tratados com
        confidencialidade e utilizados apenas para exibir seu histórico e evolução dentro da
        plataforma.
      </div>

      <!-- O que esperar -->
      <q-card flat bordered class="q-pa-md info-card q-mx-auto q-mb-xl">
        <div class="row items-center justify-around text-center q-col-gutter-md">
          <div class="col-6 col-sm-3">
            <q-icon name="schedule" size="30px" class="text-primary" />
            <div class="text-body2 text-weight-medium q-mt-xs">5–10 min</div>
          </div>
          <div class="col-6 col-sm-3">
            <q-icon name="format_list_numbered" size="30px" class="text-primary" />
            <div class="text-body2 text-weight-medium q-mt-xs">20 perguntas</div>
          </div>
          <div class="col-6 col-sm-3">
            <q-icon name="thumb_up_alt" size="30px" class="text-primary" />
            <div class="text-body2 text-weight-medium q-mt-xs">Respostas: Sim/Não</div>
          </div>
          <div class="col-6 col-sm-3">
            <q-icon name="child_care" size="30px" class="text-primary" />
            <div class="text-body2 text-weight-medium q-mt-xs">16–30 meses</div>
          </div>
        </div>
      </q-card>

      <!-- CTA -->
      <q-card flat bordered class="q-pa-lg cta-card q-mx-auto text-center">
        <div class="text-body1 text-grey-8 q-mb-md">
          Antes de iniciar, será necessário confirmar o consentimento de uso dos dados.
        </div>

        <div class="row justify-center q-col-gutter-sm">
          <!-- Ver histórico (primeiro) -->
          <div class="col-12 col-sm-auto">
            <q-btn
              :style="{ backgroundColor: 'var(--system-color)' }"
              unelevated
              text-color="white"
              no-caps
              class="q-py-md q-px-xl text-bold full-width"
              label="Ver histórico"
              @click="goHistory"
              :aria-label="'Ver histórico de pré-diagnóstico'"
            />
          </div>

          <!-- Continuar (depois) -->
          <div class="col-12 col-sm-auto">
            <q-btn
              :style="{ backgroundColor: 'var(--system-color)' }"
              unelevated
              text-color="white"
              no-caps
              class="q-py-md q-px-xl text-bold full-width"
              :loading="loading"
              label="Continuar"
              @click="start"
              :aria-label="'Prosseguir para consentimento do pré-diagnóstico'"
            />
          </div>
        </div>

        <div v-if="errorMsg" class="text-negative text-center q-mt-md">
          {{ errorMsg }}
        </div>
      </q-card>
    </div>
  </q-page>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import PreDiagnosisService from 'src/services/PreDiagnosisService'

const router = useRouter()
const $q = useQuasar()

const loading = ref(false)
const errorMsg = ref('')

function goHome() {
  router.push('/home')
}

async function start() {
  errorMsg.value = ''
  loading.value = true
  try {
    const { data } = await PreDiagnosisService.GetQuestions('mchat-rf', 'pt-BR')
    if (!data || !data.length) {
      errorMsg.value = 'Não foi possível carregar o questionário.'
      $q.notify({ type: 'warning', message: 'Questionário indisponível no momento.' })
      return
    }
    router.push({ name: 'pre-consent' })
  } catch (e) {
    errorMsg.value = e?.response?.data || 'Erro ao carregar o questionário.'
    $q.notify({ type: 'negative', message: 'Falha ao carregar. Tente novamente.' })
  } finally {
    loading.value = false
  }
}

function goHistory() {
  router.push({ name: 'pre-history' })
}
</script>

<style scoped>
.intro-page {
  display: flex;
  justify-content: center;
  padding: 32px 16px;
  position: relative;
}

.back-btn {
  position: absolute;
  top: 16px;
  left: 16px;
}

.intro-container {
  width: 100%;
  max-width: 780px;
  text-align: center;
}

.intro-text {
  max-width: 660px;
  font-size: 1.08rem;
  line-height: 1.65;
  text-align: justify;
  margin: 0 auto;
}

.info-card,
.cta-card {
  max-width: 660px;
}

.text-h5 {
  font-size: 1.5rem;
}

.text-body1 {
  font-size: 1.08rem;
}

.full-width {
  width: 100%;
}
</style>
