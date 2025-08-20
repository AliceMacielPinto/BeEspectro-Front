<template>
  <q-layout view="lHh Lpr lFf">
    <q-page-container>
      <q-page class="flex flex-center">
        <q-card class="q-pa-xl shadow-2 rounded-borders" style="width: 100%; max-width: 400px">
          <div class="text-center">
            <img src="src/assets/logo_espectro.png" alt="Logo Espectro" style="height: 80px" />
            <div class="text-h5 q-mt-md">Redefinir Senha</div>
            <q-separator class="q-my-md" />
            <div class="text-body2 text-grey-7">
              Digite o código enviado por e-mail e sua nova senha.
            </div>
          </div>

          <q-form @submit.prevent="verifyCode">
            <q-input
              v-model="form.code"
              label="Código"
              outlined
              dense
              autofocus
              required
              class="q-mt-md"
            />

            <q-input
              v-model="form.newPassword"
              label="Nova Senha"
              :type="isPwdNew ? 'password' : 'text'"
              outlined
              dense
              required
              class="q-mt-md"
            >
              <template v-slot:append>
                <q-icon
                  :name="isPwdNew ? 'visibility_off' : 'visibility'"
                  class="cursor-pointer"
                  @click="isPwdNew = !isPwdNew"
                />
              </template>
            </q-input>

            <!-- Confirmar senha -->
            <q-input
              v-model="form.confirmPassword"
              label="Confirmar Senha"
              :type="isPwdConfirm ? 'password' : 'text'"
              outlined
              dense
              required
              class="q-mt-md"
            >
              <template v-slot:append>
                <q-icon
                  :name="isPwdConfirm ? 'visibility_off' : 'visibility'"
                  class="cursor-pointer"
                  @click="isPwdConfirm = !isPwdConfirm"
                />
              </template>
            </q-input>

            <q-btn
              label="Redefinir Senha"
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

// Recebe email via query ou props
const email = ref(router.currentRoute.value.query.email || '')

// controle de exibição das senhas
const isPwdNew = ref(true)
const isPwdConfirm = ref(true)

const form = ref({
  code: '',
  newPassword: '',
  confirmPassword: '',
})

const verifyCode = async () => {
  if (!form.value.code || !form.value.newPassword || !form.value.confirmPassword) {
    $q.notify({ type: 'negative', message: 'Preencha todos os campos.' })
    return
  }

  if (form.value.newPassword !== form.value.confirmPassword) {
    $q.notify({ type: 'negative', message: 'As senhas não conferem.' })
    return
  }

  try {
    console.log(
      'Email enviado:',
      email.value,
      'Código enviado: ',
      form.value.code,
      'Senha enviada: ',
      form.value.newPassword,
    )

    const response = await BeEspectroService.VerifyCode({
      Email: email.value,
      Code: form.value.code,
      NewPassword: form.value.newPassword,
    })

    if (response.data && response.data.success) {
      $q.notify({ type: 'positive', message: 'Senha redefinida com sucesso!' })
      router.push('/login')
    } else {
      $q.notify({ type: 'negative', message: response.data.message || 'Erro ao redefinir senha.' })
    }
  } catch (error) {
    console.error(error)
    $q.notify({ type: 'negative', message: 'Erro ao tentar redefinir a senha.' })
  }
}
</script>
