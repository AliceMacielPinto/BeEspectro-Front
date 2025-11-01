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

            <q-btn label="Entrar" color="primary" class="full-width q-mt-lg" type="submit" />

            <!-- Botão de Login com Google -->
            <!-- <q-btn
              outline
              color="red"
              icon="img:https://cdn.jsdelivr.net/gh/devicons/devicon/icons/google/google-original.svg"
              label="Entrar com Google"
              class="full-width q-mt-md"
              @click="loginWithGoogle"
            />-->

            <div class="text-center q-mt-md">
              <router-link to="/cadastro"> Ainda não tem conta? Cadastre-se </router-link>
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
//let googleReady = false
const isPwd = ref(true)

const form = ref({
  LoginUser: '',
  password: '',
})

// Login normal (email/senha)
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
      console.log('response: ', response)
      localStorage.setItem('authToken', response.data.token || 'true') // Se a API não manda token, usa "true"
      localStorage.setItem('email', response.data.user.email || 'true') // Se a API não manda token, usa "true"
      localStorage.setItem('typeOfUser', response.data.user.typeOfUser || 'true') // Se a API não manda token, usa "true"
      localStorage.setItem('token', response.data.token) // chave que o Pré-Diagnóstico usa
      localStorage.setItem('userEmail', response.data.user.email) // fallback por header X-User-Email
      localStorage.setItem('typeOfUser', String(response.data.user.typeOfUser))
      if (response.data.requires2FA) {
        // Redireciona para a tela de 2FA, passando o email
        router.push({ path: '/2fa', query: { email: form.value.LoginUser } })
      } else {
        // Login direto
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

// Login com Google via popup clássico
/*const loginWithGoogle = () => {
  if (!googleReady) {
    $q.notify({ type: 'warning', message: 'Google Login ainda está carregando. Tente novamente.' })
    return
  }

  window.google.accounts.id.initialize({
    client_id: '592001824853-l1go5o8q5h3cv23u1j74fk82ar5vqrtf.apps.googleusercontent.com',
    callback: handleGoogleResponse,
    ux_mode: 'popup', // ✅ força abrir popup clássico
    auto_select: false,
    cancel_on_tap_outside: false,
  })

  // Abre o popup de login, mesmo que usuário não esteja logado
  window.google.accounts.id.prompt()
}

const handleGoogleResponse = async (response) => {
  console.log('Token Google JWT:', response.credential)
  try {
    const apiResponse = await BeEspectroService.loginWithGoogle({ token: response.credential })
    if (apiResponse.data.success) {
      $q.notify({ type: 'positive', message: 'Login com Google realizado!' })
      router.push('/home')
    } else {
      $q.notify({ type: 'negative', message: 'Falha no login com Google.' })
    }
  } catch (error) {
    console.error(error)
    $q.notify({ type: 'negative', message: 'Erro no login com Google.' })
  }
}*/

// Verifica se o Google Identity Services carregou
onMounted(() => {
  /*  const checkGoogle = setInterval(() => {
    if (window.google && window.google.accounts) {
      googleReady = true
      clearInterval(checkGoogle)
    }
  }, 100)*/
})
</script>
