<template>
  <q-layout view="lHh Lpr lFf">
    <q-page-container>
      <q-page class="flex flex-center">
        <q-card class="q-pa-xl shadow-2 rounded-borders" style="width: 100%; max-width: 400px">
          <div class="text-center">
            <img src="src/assets/logo_espectro.png" alt="Logo Espectro" style="height: 80px" />
            <div class="text-h5 q-mt-md">Login</div>
            <q-separator class="q-my-md" />
          </div>

          <q-form @submit.prevent="login">
            <q-input
              v-model="form.LoginUser"
              label="E-mail"
              type="email"
              outlined
              dense
              autofocus
              required
            />
            <q-input
              v-model="form.password"
              label="Senha"
              :type="isPwd ? 'password' : 'text'"
              outlined
              dense
              class="q-mt-md"
              required
            >
              <template v-slot:append>
                <q-icon
                  :name="isPwd ? 'visibility_off' : 'visibility'"
                  class="cursor-pointer"
                  @click="isPwd = !isPwd"
                />
              </template>
            </q-input>

            <div class="text-center q-mt-md">
              <router-link to="/forgotPassword"> Esqueceu a senha? </router-link>
            </div>

            <!-- Botão principal: envia login e código de verificação automaticamente -->
            <q-btn label="Entrar" color="primary" class="full-width q-mt-lg" type="submit" />

            <div class="text-center q-mt-md">
              <router-link to="/cadastro"> Ainda não tem conta? Cadastre-se </router-link>
            </div>

            <div class="text-center q-mt-md">
              <router-link to="/manual"> Manual do usuário </router-link>
            </div>
          </q-form>
        </q-card>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { useRouter } from 'vue-router'
import BeEspectroService from 'src/services/BeEspectroService'

const $q = useQuasar()
const router = useRouter()
const isPwd = ref(true)

const form = ref({
  LoginUser: '',
  password: '',
})

// 🔑 Login com envio automático do código de verificação
const login = async () => {
  if (!form.value.LoginUser || !form.value.password) {
    $q.notify({ type: 'negative', message: 'Preencha todos os campos.' })
    return
  }

  try {
    const response = await BeEspectroService.login({
      LoginUser: form.value.LoginUser,
      Password: form.value.password,
    })

    if (response.data && response.data.success) {
      localStorage.setItem('authToken', response.data.token || 'true')
      localStorage.setItem('email', response.data.user.email || 'true')
      localStorage.setItem('typeOfUser', response.data.user.typeOfUser || 'true')

      localStorage.setItem('token', response.data.token) // chave que o Pré-Diagnóstico usa
      localStorage.setItem('userEmail', response.data.user.email) // fallback por header X-User-Email
      localStorage.setItem('typeOfUser', String(response.data.user.typeOfUser))
      if (response.data.requires2FA) {
        // Verifica se já fez 2FA nas últimas 24h
        const last2FA = localStorage.getItem('last2FA')
        const now = new Date()

        if (last2FA) {
          const diff = now - new Date(last2FA)
          if (diff < 24 * 60 * 60 * 1000) {
            // Já fez 2FA recentemente → login direto
            $q.notify({
              type: 'positive',
              message: 'Login realizado com sucesso! (2FA já feito nas últimas 24h)',
            })
            router.push('/home')
            return
          }
        }

        // Caso não tenha feito 2FA ou já passou 24h → envia código
        await BeEspectroService.SendTwoFactorCode({ Email: form.value.LoginUser })
        $q.notify({ type: 'positive', message: 'Código de verificação enviado!' })
        router.push({ path: '/2fa', query: { email: form.value.LoginUser } })
      } else {
        // Login sem 2FA
        localStorage.setItem('authToken', response.data.token || 'true')
        localStorage.setItem('email', response.data.user.email || 'true')
        localStorage.setItem('typeOfUser', response.data.user.typeOfUser || 'true')

        localStorage.setItem('token', response.data.token) // chave que o Pré-Diagnóstico usa
        localStorage.setItem('userEmail', response.data.user.email) // fallback por header X-User-Email
        localStorage.setItem('typeOfUser', String(response.data.user.typeOfUser))
        $q.notify({ type: 'positive', message: 'Login realizado com sucesso!' })
        router.push('/home')
      }
    } else {
      $q.notify({ type: 'negative', message: 'E-mail ou senha incorretos.' })
    }
  } catch (error) {
    console.error(error)
    $q.notify({ type: 'negative', message: 'Erro ao tentar fazer login.' })
  }
}

onMounted(() => {
  // Se precisar de algo ao montar a página
})
</script>
