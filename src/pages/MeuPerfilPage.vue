<template>
  <q-layout view="lHh Lpr lFf">
    <div class="bg-overlay"></div>
    <div class="top-section"></div>

    <q-page-container>
      <q-page class="page-wrapper">
        <q-card class="profile-card shadow-2 rounded-borders">
          <!-- Avatar circular flutuante -->
          <div class="avatar-floating">
            <img :src="photoSrc" alt="Avatar" />
          </div>

          <div class="text-center" style="margin-top: 60px">
            <div class="text-h6 text-primary">{{ user.name }}</div>
            <div class="text-subtitle2 text-grey">{{ user.email }}</div>
          </div>

          <div class="q-mt-lg">
            <q-list bordered separator>
              <q-item clickable v-ripple @click="goToDados">
                <q-item-section avatar>
                  <q-icon name="person" />
                </q-item-section>
                <q-item-section>Dados / Personalizações</q-item-section>
              </q-item>

              <q-item clickable v-ripple @click="goToMeuCirculo">
                <q-item-section avatar>
                  <q-icon name="group" />
                </q-item-section>
                <q-item-section>Meu Círculo</q-item-section>
              </q-item>

              <q-item clickable v-ripple @click="goToManual">
                <q-item-section avatar>
                  <q-icon name="book" />
                </q-item-section>
                <q-item-section>Manual do Usuário</q-item-section>
              </q-item>

              <q-item clickable v-ripple @click="logout">
                <q-item-section avatar>
                  <q-icon name="logout" />
                </q-item-section>
                <q-item-section>Sair</q-item-section>
              </q-item>
            </q-list>
          </div>
        </q-card>
        <q-dialog v-model="showGuardianPopup">
          <q-card>
            <q-card-section class="text-h6">Atenção</q-card-section>
            <q-card-section>
              Você é menor de idade e não possui um responsável legal cadastrado. Por favor, vá até
              a seção "Meu Círculo" e cadastre um responsável.
            </q-card-section>
            <q-card-actions align="right">
              <q-btn flat label="Ir para Meu Círculo" color="primary" @click="goToMeuCirculo" />
            </q-card-actions>
          </q-card>
        </q-dialog>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import BeEspectroService from 'src/services/BeEspectroService'

const router = useRouter()
const showGuardianPopup = ref(false)
const defaultAvatar = 'https://cdn-icons-png.flaticon.com/512/149/149071.png'

const user = ref({
  name: '',
  email: '',
})

function calcularIdade(dateString) {
  if (!dateString) return 0
  const hoje = new Date()
  const nascimento = new Date(dateString)
  let idade = hoje.getFullYear() - nascimento.getFullYear()
  const mes = hoje.getMonth() - nascimento.getMonth()

  if (mes < 0 || (mes === 0 && hoje.getDate() < nascimento.getDate())) {
    idade--
  }
  return idade
}

const photoSrc = computed(() => {
  return user.value.photo ? `data:image/png;base64,${user.value.photo}` : defaultAvatar
})

const loadUser = async () => {
  try {
    const email = localStorage.getItem('email')
    if (!email) {
      console.error('Nenhum email encontrado no localStorage')
      return
    }

    const response = await BeEspectroService.getUser(email)
    console.log('response: ', response)
    if (response?.data) {
      const { name, lastName, email: userEmail, legalGuardian, dateOfBirth, photo } = response.data

      // Junta name + lastName antes de setar no objeto reativo
      user.value.name = `${name} ${lastName}`.trim()
      user.value.email = userEmail
      user.value.legalGuardian = legalGuardian
      user.value.photo = photo || null

      // Converte data e calcula idade
      if (dateOfBirth) {
        const dateObj = new Date(dateOfBirth)
        user.value.dateOfBirth = dateObj.toISOString().split('T')[0] // yyyy-mm-dd
        const idade = calcularIdade(dateOfBirth)

        // Se for menor de 18 e não tiver responsável
        if (idade < 18 && !legalGuardian) {
          showGuardianPopup.value = true
        }
      }
    } else {
      console.error('Resposta inválida da API', response)
    }
  } catch (error) {
    console.error('Erro ao buscar usuário:', error)
  }
}

function goToDados() {
  router.push('/dados')
}

function goToMeuCirculo() {
  router.push('/meuCirculo')
  showGuardianPopup.value = false
}

function goToManual() {
  router.push('/manual')
}

function logout() {
  localStorage.removeItem('authToken')
  localStorage.removeItem('email')
  localStorage.removeItem('typeOfUser')

  // Redireciona para login
  router.push('/login')
}
onMounted(async () => {
  await loadUser()
})
</script>

<style scoped>
.top-section {
  background-color: var(--system-color);
  height: 25vh;
  border-bottom-left-radius: 40px;
  border-bottom-right-radius: 40px;
  position: relative;
  z-index: 1;
}

.page-wrapper {
  position: relative;
  z-index: 2;
  margin-top: -12.5vh;
  padding: 0 16px;
  display: block;
}

.profile-card {
  border-radius: 20px;
  background: white;
  width: 100%;
  max-width: 400px;
  position: relative;
  z-index: 3;
  margin: 0 auto;
  padding-top: 60px; /* espaço para o avatar */
}

.avatar-floating {
  position: absolute;
  top: -50px;
  left: 50%;
  transform: translateX(-50%);
  width: 100px;
  height: 100px;
  border-radius: 50%;
  overflow: hidden;
  border: 3px solid white;
  /* Remover essa linha: */
  /* background-color: white; */
}

.avatar-floating img {
  width: 100%;
  height: 100%;
  object-fit: cover; /* mantém proporção e preenche o círculo */
  display: block;
  border-radius: 50%;
}

.bg-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100vh;
  background: url('../assets/bg-home.jpg') no-repeat center center;
  background-size: cover;
  opacity: 0.5;
  filter: blur(6px);
  z-index: -1;
}

.q-list {
  padding: 16px;
}

.q-item {
  background-color: rgba(64, 149, 198, 0.2);
  border-radius: 12px;
  margin-bottom: 12px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  padding: 8px 12px;
}

.q-item-section.avatar {
  background-color: #d6eaf8;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.q-item-section.avatar .q-icon {
  color: #4095c6;
  font-size: 20px;
}

.q-item-section {
  font-weight: bold;
  color: #000;
}
</style>
