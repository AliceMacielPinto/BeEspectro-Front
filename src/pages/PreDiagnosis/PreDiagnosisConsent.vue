<template>
  <q-page class="consent-page">
    <!--Botão Voltar -->
    <div class="back-btn">
      <q-btn
        flat
        dense
        color="black"
        icon="arrow_back"
        label="Voltar"
        no-caps
        @click="$router.push({ name: 'pre-intro' })"
      />
    </div>

    <!-- Conteúdo central -->
    <div class="consent-container">
      <h6 class="text-primary text-bold q-mb-md text-center">Consentimento e Privacidade</h6>

      <q-card flat bordered class="q-pa-lg consent-card q-mx-auto">
        <div class="intro text-body1 q-mb-md">
          Este questionário é uma <b>triagem baseada em evidências</b> e não substitui avaliação
          clínica. Os resultados têm caráter orientativo e podem indicar necessidade de
          acompanhamento profissional. Seus dados são tratados de forma confidencial e utilizados
          apenas para exibir seu histórico e evolução dentro da plataforma.
        </div>

        <q-separator class="q-mb-md" />

        <q-list padding class="q-mb-lg">
          <q-item tag="label" v-ripple>
            <q-item-section avatar>
              <q-checkbox v-model="acceptedPrivacy" />
            </q-item-section>
            <q-item-section>
              <q-item-label class="text-body1">
                Li e concordo com o uso dos meus dados conforme descrito acima.
              </q-item-label>
              <q-item-label caption>
                Você poderá remover um teste do histórico a qualquer momento.
              </q-item-label>
            </q-item-section>
          </q-item>

          <q-item tag="label" v-ripple>
            <q-item-section avatar>
              <q-toggle v-model="shareWithCircle" />
            </q-item-section>
            <q-item-section>
              <q-item-label class="text-body1">
                (Opcional) Permitir que meu círculo de cuidado visualize este resultado.
              </q-item-label>
              <q-item-label caption>
                Você pode alterar essa escolha futuramente nas configurações de privacidade.
              </q-item-label>
            </q-item-section>
          </q-item>
        </q-list>

        <q-banner v-if="needsAuthHint" class="bg-orange-2 text-orange-10 q-mb-md" rounded dense>
          Para salvar o consentimento e realizar o teste, faça login
          <span v-if="!hasJwt && hasEmail"> (usando o e-mail informado).</span>
        </q-banner>

        <div v-if="errorMsg" class="text-negative q-mb-md text-center">{{ errorMsg }}</div>

        <div class="row justify-center q-gutter-sm">
          <q-btn
            :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
            unelevated
            no-caps
            :disable="!acceptedPrivacy"
            :loading="saving"
            class="q-px-xl q-py-md text-bold"
            label="Concordo e continuar"
            @click="confirmAndGo"
          />
          <q-btn flat no-caps label="Agora não" @click="$router.push({ name: 'pre-intro' })" />
        </div>

        <!-- Rodapé legal M-CHAT-R/F -->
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
          <a href="https://www.mchatscreen.com" target="_blank" rel="noopener"
            >www.mchatscreen.com</a
          >.
        </div>
      </q-card>
    </div>
  </q-page>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import PreDiagnosisService from 'src/services/PreDiagnosisService'

const router = useRouter()
const $q = useQuasar()

const formKey = 'mchat-rf'
const locale = 'pt-BR'

const acceptedPrivacy = ref(false)
const shareWithCircle = ref(false)
const saving = ref(false)
const errorMsg = ref('')

// heurística para mostrar aviso de auth
const token = localStorage.getItem('token') || null
const email = localStorage.getItem('userEmail') || null
const hasJwt = !!token
const hasEmail = !!email
const needsAuthHint = computed(() => !hasJwt && !hasEmail)

async function confirmAndGo() {
  errorMsg.value = ''
  if (!acceptedPrivacy.value) {
    $q.notify({ type: 'warning', message: 'É necessário aceitar o termo de privacidade.' })
    return
  }

  saving.value = true
  try {
    await PreDiagnosisService.SaveConsent(
      {
        formKey,
        locale,
        acceptedPrivacy: true,
        agreedShareWithCircle: !!shareWithCircle.value,
      },
      email, // usado como X-User-Email quando não há JWT
    )
    $q.notify({ type: 'positive', message: 'Consentimento registrado.' })
    router.push({ name: 'pre-questions' })
  } catch (e) {
    errorMsg.value = e?.response?.data || 'Não foi possível salvar o consentimento.'
    $q.notify({ type: 'negative', message: errorMsg.value })
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.consent-page {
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

.consent-container {
  width: 100%;
  max-width: 820px;
}

.consent-card {
  max-width: 760px;
}

.intro {
  text-align: justify;
  font-size: 1.08rem;
  line-height: 1.65;
}

.q-item {
  min-height: 46px;
}

/* === Rodapé padronizado com a tela de resultado === */
.legal-footer {
  line-height: 1.45;
  max-width: 720px; /* mesma largura dos dois */
  margin: 0 auto; /* centraliza o bloco */
  text-align: center; /* centraliza o texto */
}
</style>
