<template>
  <q-layout view="lHh Lpr lFf">
    <q-page-container>
      <q-page class="flex flex-center">
        <q-card class="q-pa-xl shadow-2 rounded-borders" style="width: 100%; max-width: 400px">
          <div class="text-center">
            <img src="src/assets/logo_espectro.png" alt="Logo Espectro" style="height: 80px" />
            <div class="text-h5 q-mt-md">Recuperar Senha</div>
            <q-separator class="q-my-md" />
            <div class="text-body2 text-grey-7">
              Digite seu e-mail para receber as instruções de redefinição de senha.
            </div>
          </div>

          <q-form @submit.prevent="recoverPassword">
            <q-input
              v-model="form.email"
              label="E-mail"
              type="email"
              outlined
              dense
              autofocus
              required
              class="q-mt-md"
            />

            <q-btn label="Enviar" color="primary" class="full-width q-mt-lg" type="submit" />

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

const form = ref({
  email: '',
})

const recoverPassword = async () => {
  if (!form.value.email) {
    $q.notify({ type: 'negative', message: 'Por favor, insira seu e-mail.' })
    return
  }

  try {
    const response = await BeEspectroService.ForgotPassword({
      Email: form.value.email,
    })

    if (response.data && response.data.success) {
      $q.notify({ type: 'positive', message: 'Instruções enviadas para seu e-mail!' })
      router.push({ path: '/verifyCode', query: { email: form.value.email } })
    } else {
      $q.notify({ type: 'negative', message: 'Não foi possível enviar as instruções.' })
    }
  } catch (error) {
    console.error(error)
    $q.notify({ type: 'negative', message: 'Erro ao tentar recuperar senha.' })
  }
}
</script>
