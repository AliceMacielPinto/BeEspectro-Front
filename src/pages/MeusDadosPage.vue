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

          <!-- Botão para selecionar imagem -->
          <div class="q-mt-md text-center">
            <q-btn label="Alterar Foto" color="primary" @click="selectPhoto" flat />
            <input
              ref="fileInput"
              type="file"
              accept="image/*"
              class="hidden"
              @change="onFileChange"
            />
          </div>

          <div class="text-center" style="margin-top: 20px">
            <div class="text-h6 text-primary">{{ user.name }}</div>
            <div class="text-subtitle2 text-grey">{{ user.email }}</div>
          </div>

          <div class="q-mt-lg">
            <q-list bordered separator>
              <div
                class="dados-header flex items-center gap-2"
                @click="goToPerfil"
                style="cursor: pointer"
              >
                <q-icon name="arrow_back" size="20px" />
                <span>Dados</span>
              </div>
              <q-item clickable v-ripple @click="goToDados">
                <q-item-section>
                  <span><strong>Nome: </strong> {{ user.name }}</span>
                </q-item-section>
              </q-item>

              <q-item clickable v-ripple @click="goToMeuCirculo">
                <q-item-section>
                  <span><strong>Data de Nascimento: </strong> {{ user.dateOfBirth }}</span>
                </q-item-section>
              </q-item>

              <q-item clickable v-ripple @click="logout">
                <q-item-section>
                  <span><strong>CPF: </strong> {{ user.cpf }}</span>
                </q-item-section>
              </q-item>

              <q-item clickable v-ripple @click="logout">
                <q-item-section>
                  <span><strong>Celular: </strong> {{ user.phoneNumber }}</span>
                </q-item-section>
              </q-item>

              <q-item v-if="isMinor">
                <q-item-section>
                  <q-select
                    v-model="user.legalGuardian"
                    :options="circleUsers"
                    label="Responsável legal"
                    filled
                  />
                </q-item-section>
              </q-item>

              <q-item>
                <q-item-section>
                  <q-select
                    v-model="user.modulesEnabled"
                    :options="allModules"
                    multiple
                    emit-value
                    map-options
                    use-chips
                    filled
                    dense
                    label="Módulos habilitados"
                    class="modules-select"
                    popup-content-class="modules-select-popup"
                  >
                    <template #prepend>
                      <q-icon name="apps" color="primary" />
                    </template>

                    <template #selected-item="scope">
                      <q-chip
                        removable
                        @remove="scope.removeAtIndex(scope.index)"
                        class="module-chip"
                        color="primary"
                        text-color="white"
                      >
                        {{ scope.opt.label }}
                      </q-chip>
                    </template>
                  </q-select>
                </q-item-section>
              </q-item>

              <q-item clickable v-ripple @click="showColorPicker = !showColorPicker">
                <q-item-section>
                  <div class="row items-center justify-between">
                    <span><strong>Cor do sistema</strong></span>
                    <q-icon :name="showColorPicker ? 'expand_less' : 'expand_more'" />
                  </div>
                </q-item-section>
              </q-item>

              <transition name="fade-slide">
                <div v-if="showColorPicker" class="q-pa-sm">
                  <q-color
                    v-model="user.color"
                    format-model="hex"
                    default-view="palette"
                    class="q-mt-sm"
                  />
                </div>
              </transition>

              <q-btn
                label="Salvar"
                :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
                class="q-mt-md"
                @click="updateUser"
              />
            </q-list>
          </div>
        </q-card>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import BeEspectroService from 'src/services/BeEspectroService'
import { useQuasar } from 'quasar'
import { useRouter } from 'vue-router'
const router = useRouter()
const $q = useQuasar()
const defaultAvatar = 'https://cdn-icons-png.flaticon.com/512/149/149071.png'
const user = ref({
  name: '',
  email: '',
  dateOfBirth: '',
  cpf: '',
  phoneNumber: '',
  legalGuardian: '',
  photo: null,
  color: '#4095c6',
  modulesEnabled: [],
})
const showColorPicker = ref(false)

const allModules = [
  { label: 'BLOG', value: 'BLOG' },
  { label: 'ASSISTENTE VIRTUAL', value: 'ASSISTENTE' },
  { label: 'CALENDÁRIO', value: 'CALENDARIO' },
  { label: 'CONSULTAS', value: 'CONSULTAS' },
  { label: 'HISTÓRICO DE SAÚDE', value: 'HISTORICO_SAUDE' },
  { label: 'PROFISSIONAIS', value: 'PROFISSIONAIS' },
  { label: 'ACOLHIMENTO', value: 'ACOLHIMENTO' },
  { label: 'FÓRUM', value: 'FORUM' },
  { label: 'ATIVIDADES', value: 'ATIVIDADES' },
  { label: 'EDUCAÇÃO', value: 'EDUCACAO' },
  { label: 'DIÁRIO', value: 'DIARIO' },
  { label: 'PRÉ-DIAGNÓSTICO', value: 'PREDIAGNOSTICO' },
  { label: 'EMOÇÕES', value: 'EMOCOES' },
  { label: 'MAPA ACESSÍVEL', value: 'MAPA' },
]

const circleUsers = ref([]) // Lista do círculo para o select
const isMinor = computed(() => {
  if (!user.value.dateOfBirth) return false
  const [dia, mes, ano] = user.value.dateOfBirth.split('/')
  const birthDate = new Date(`${ano}-${mes}-${dia}`)
  const ageDiff = Date.now() - birthDate.getTime()
  const ageDate = new Date(ageDiff)
  return Math.abs(ageDate.getUTCFullYear() - 1970) < 18
})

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
      const { name, lastName, email: userEmail, dateOfBirth, photo, color } = response.data

      // Junta name + lastName antes de setar no objeto reativo
      user.value.name = `${name} ${lastName}`.trim()
      user.value.email = userEmail
      user.value.photo = photo || null
      user.value.color = color || '#4095c6'
      user.value.modulesEnabled = response.data.modulesEnabled
        ? response.data.modulesEnabled.split(';')
        : []

      // Converte data ISO para dd/mm/aaaa
      if (dateOfBirth) {
        const dateObj = new Date(dateOfBirth)
        const dia = String(dateObj.getDate()).padStart(2, '0')
        const mes = String(dateObj.getMonth() + 1).padStart(2, '0')
        const ano = dateObj.getFullYear()
        user.value.dateOfBirth = `${dia}/${mes}/${ano}`
      } else {
        user.value.dateOfBirth = ''
      }
      user.value.cpf = response.data.cpf
      user.value.phoneNumber = response.data.phoneNumber
      user.value.legalGuardian = response.data.legalGuardian || ''
    } else {
      console.error('Resposta inválida da API', response)
    }

    // Se menor de idade, carregar usuários do círculo
    if (isMinor.value) {
      const circleResp = await BeEspectroService.GetMyCircle(email)
      circleUsers.value = circleResp?.data?.map((u) => u.email) || []
    }
  } catch (error) {
    console.error('Erro ao buscar usuário:', error)
  }
}

const fileInput = ref(null)
const selectPhoto = () => fileInput.value.click()

const onFileChange = (event) => {
  const file = event.target.files[0]
  if (!file) return

  const reader = new FileReader()
  reader.onload = () => {
    const base64 = reader.result.split(',')[1]
    user.value.photo = base64
  }
  reader.readAsDataURL(file)
}

const updateUser = async () => {
  try {
    if (!user.value) return

    const userData = {
      ...user.value,
      modulesEnabled: user.value.modulesEnabled.join(';'),
      dateOfBirth: user.value.dateOfBirth
        ? new Date(user.value.dateOfBirth.split('/').reverse().join('-')).toISOString()
        : null,
    }

    localStorage.setItem('systemColor', user.value.color)

    await BeEspectroService.updateUser(user.value.email, userData)

    $q.notify({ type: 'positive', message: 'Dados atualizados com sucesso!' })
  } catch (err) {
    console.error(err)
    $q.notify({ type: 'negative', message: 'Erro ao cadastrar. Verifique os dados.' })
  }
}

function goToDados() {}
function goToMeuCirculo() {}
function logout() {}

function goToPerfil() {
  router.push('/meuPerfil')
}
onMounted(async () => {
  await loadUser()
})
</script>

<style scoped>
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.25s ease;
}

.fade-slide-enter-from,
.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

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
  color: var(--system-color);
  font-size: 20px;
}

.q-item-section {
  font-weight: bold;
  color: #000;
}
.dados-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: bold;
  font-size: 14px;
  padding: 12px;
  color: #000;
}
.modules-select >>> .q-field__control {
  border-radius: 12px;
  background: rgba(64, 149, 198, 0.12);
  border: 1.5px solid rgba(64, 149, 198, 0.3);
}

.modules-select >>> .q-field__label {
  font-weight: 600;
  color: #2c3e50;
}

.module-chip {
  border-radius: 14px;
  padding: 4px 10px;
  font-size: 12px;
  font-weight: bold;
}

.modules-select-popup {
  border-radius: 16px !important;
  padding: 4px 0;
  background: white !important;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.15);
}

.modules-select-popup .q-item {
  border-radius: 10px;
  margin: 4px 8px;
}

.modules-select-popup .q-item--active {
  background-color: var(--system-color) !important;
  color: white !important;
}

.modules-select-popup .q-item:hover {
  background-color: rgba(64, 149, 198, 0.15);
}
</style>
