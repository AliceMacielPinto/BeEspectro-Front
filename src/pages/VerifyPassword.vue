<template>
  <q-layout view="lHh Lpr lFf">
    <q-page-container>
      <q-page class="flex flex-center">
        <q-card class="q-pa-xl shadow-2 rounded-borders" style="width: 100%; max-width: 400px">
          <div class="text-center">
            <img src="src/assets/logo_espectro.png" alt="Logo Espectro" style="height: 80px" />
            <div class="text-h5 q-mt-md">Verificação em Duas Etapas</div>
            <q-separator class="q-my-md" />
            <div class="text-body2 text-grey-7">Digite o código que enviamos para seu e-mail.</div>
          </div>

          <q-form @submit.prevent="verify2FA">
            <q-input
              v-model="form.code"
              label="Código"
              outlined
              dense
              autofocus
              required
              class="q-mt-md"
            />

            <q-btn
              label="Verificar Código"
              color="primary"
              class="full-width q-mt-lg"
              type="submit"
            />

            <div class="text-center q-mt-md">
              <router-link to="/login"> Voltar para Login </router-link>
            </div>
          </q-form>
        </q-card>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { ref } from 'vue'
import { useQuasar } from 'quasar'
import { useRouter } from 'vue-router'
import BeEspectroService from 'src/services/BeEspectroService'

const $q = useQuasar()
const router = useRouter()

// Recebe email via query
const email = ref(router.currentRoute.value.query.email || '')

const form = ref({
  code: '',
})

const verify2FA = async () => {
  if (!form.value.code) {
    $q.notify({ type: 'negative', message: 'Digite o código enviado.' })
    return
  }

  try {
    console.log('Email enviado:', email.value, 'Código: ', form.value.code)

    const response = await BeEspectroService.VerifyTwoFactorCode({
      Email: email.value,
      Code: form.value.code,
    })

    if (response.data && response.data.success) {
      $q.notify({ type: 'positive', message: 'Login concluído com sucesso!' })
      router.push('/home') // ou para o dashboard
    } else {
      $q.notify({ type: 'negative', message: response.data.message || 'Código inválido.' })
    }
  } catch (error) {
    console.error(error)
    $q.notify({ type: 'negative', message: 'Erro ao verificar o código.' })
  }
}
</script>
