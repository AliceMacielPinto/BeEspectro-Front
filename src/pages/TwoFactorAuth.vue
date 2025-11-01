<template>
  <q-layout view="lHh Lpr lFf">
    <q-page-container>
      <q-page class="flex flex-center">
        <q-card class="q-pa-xl" style="width: 100%; max-width: 400px">
          <div class="text-center">
            <div class="text-h5 q-mt-md">Verificação em 2 Etapas</div>
            <q-separator class="q-my-md" />
            <div class="text-body2 text-grey-7">
              Digite o código enviado para <b>{{ email }}</b>
            </div>
          </div>

          <q-form @submit.prevent="confirm">
            <q-input
              v-model="code"
              label="Código"
              maxlength="6"
              mask="######"
              class="q-mt-md"
              outlined
              dense
            />
            <div class="row q-gutter-sm q-mt-md">
              <q-btn type="submit" label="Confirmar" color="primary" class="col" />
              <q-btn outline label="Reenviar" class="col" @click="resend" />
            </div>
          </q-form>
        </q-card>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import BeEspectroService from 'src/services/BeEspectroService'

const $q = useQuasar()
const router = useRouter()
const route = useRoute()

const email = ref(route.query.email || '')
const code = ref('')

// Botão "Reenviar"
async function resend() {
  try {
    await BeEspectroService.SendTwoFactorCode({ Email: email.value })
    $q.notify({ type: 'positive', message: 'Código reenviado' })
  } catch (error) {
    console.error(error)
    $q.notify({ type: 'negative', message: 'Erro ao reenviar código' })
  }
}

// Confirmação do código
async function confirm() {
  try {
    const res = await BeEspectroService.VerifyTwoFactorCode({
      Email: email.value,
      Code: code.value,
    })

    if (res.data?.success) {
      // Salva timestamp da última 2FA
      localStorage.setItem('last2FA', new Date().toISOString())

      $q.notify({ type: 'positive', message: 'Verificação concluída' })
      router.push('/home')
    } else {
      $q.notify({ type: 'negative', message: res.data?.message || 'Código incorreto' })
    }
  } catch (error) {
    console.error(error)
    $q.notify({ type: 'negative', message: 'Erro ao verificar código' })
  }
}
</script>
