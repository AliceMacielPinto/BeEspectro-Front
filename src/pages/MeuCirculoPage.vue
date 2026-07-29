<template>
  <q-layout view="lHh Lpr lFf">
    <div class="top-section"></div>

    <q-page-container>
      <q-page class="page-wrapper">
        <q-card class="profile-card shadow-2">
          <!-- Avatar -->
          <div class="avatar-floating">
            <img :src="photoSrc" alt="Avatar" />
          </div>

          <!-- Nome e e-mail -->
          <div class="text-center" style="margin-top: 20px">
            <div class="text-h6 text-primary">{{ user.name }}</div>
            <div class="text-subtitle2 text-grey">{{ user.email }}</div>
          </div>

          <!-- Cabeçalho -->
          <div
            class="dados-header flex items-center gap-2"
            @click="goToPerfil"
            style="cursor: pointer"
          >
            <q-icon name="arrow_back" size="20px" />
            <span>Meu Círculo</span>
          </div>

          <!-- Campo de busca -->
          <div class="q-px-md q-mb-md">
            <q-input
              outlined
              dense
              v-model="busca"
              placeholder="Busque por profissionais"
              @keyup.enter="procurarPessoa"
            >
              <template v-slot:append>
                <q-icon name="search" class="cursor-pointer" @click="procurarPessoa" />
              </template>
            </q-input>
          </div>

          <!-- Estado 1: Lista inicial -->
          <q-list v-if="estado === 'lista'">
            <q-item v-for="(pessoa, i) in pessoas" :key="i" clickable v-ripple>
              <q-item-section avatar>
                <div class="avatar-item"></div>
              </q-item-section>
              <q-item-section>
                <div class="nome">{{ pessoa.name }}</div>
                <div class="funcao">{{ pessoa.nickName }}</div>
              </q-item-section>
            </q-item>
          </q-list>

          <!-- Estado 2: Resultado busca -->
          <q-list v-if="estado === 'busca'">
            <q-item v-for="(pessoa, i) in resultadosBusca" :key="i" clickable v-ripple>
              <q-item-section avatar>
                <div class="avatar-item"></div>
              </q-item-section>
              <q-item-section>
                <div class="nome">{{ pessoa.name }}</div>
                <div class="funcao">{{ pessoa.email }}</div>
              </q-item-section>
              <q-item-section side>
                <q-checkbox
                  v-model="pessoa.selecionado"
                  @update:model-value="() => selecionarPessoa(pessoa)"
                />
              </q-item-section>
            </q-item>
          </q-list>

          <!-- Estado 3: Adicionar parentesco -->
          <q-list v-if="estado === 'adicionar' && pessoaSelecionada">
            <q-item>
              <q-item-section avatar>
                <div class="avatar-item"></div>
              </q-item-section>
              <q-item-section>
                <div class="nome">{{ pessoaSelecionada.name }}</div>
                <q-input
                  dense
                  outlined
                  v-model="parentesco"
                  placeholder="Adicionar parentesco / profissional"
                />
              </q-item-section>
              <q-item-section side>
                <q-btn
                  dense
                  label="Salvar"
                  :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
                  @click="salvarPessoa"
                />
              </q-item-section>
            </q-item>
          </q-list>

          <!-- Botão adicionar -->
          <div class="botao-adicionar" v-if="estado === 'lista'">
            <q-btn
              label="Adicionar"
              :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
              rounded
              dense
              no-caps
              @click="novoContato"
            />
          </div>
        </q-card>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import BeEspectroService from 'src/services/BeEspectroService'
import { useRouter } from 'vue-router'
const router = useRouter()
const defaultAvatar = 'https://cdn-icons-png.flaticon.com/512/149/149071.png'

const user = ref({
  name: '',
  email: '',
  dateOfBirth: '',
  cpf: '',
  phoneNumber: '',
  //legalGuardian: '',
})

const pessoas = ref([])
const resultadosBusca = ref([])
const pessoaSelecionada = ref(null)
const estado = ref('lista') // lista | busca | adicionar
const busca = ref('')
const parentesco = ref('')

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
      const { name, lastName, email: userEmail, dateOfBirth, photo } = response.data

      // Junta name + lastName antes de setar no objeto reativo
      user.value.name = `${name} ${lastName}`.trim()
      user.value.email = userEmail
      user.value.photo = photo || null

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
    } else {
      console.error('Resposta inválida da API', response)
    }
  } catch (error) {
    console.error('Erro ao buscar usuário:', error)
  }
}
onMounted(async () => {
  await loadUser()
  carregarCirculo()
})

async function carregarCirculo() {
  try {
    const resp = await BeEspectroService.GetMyCircle(user.value.email)
    pessoas.value = resp.data
  } catch (err) {
    console.error('Erro ao carregar círculo:', err)
  }
}

async function procurarPessoa() {
  if (!busca.value) return
  try {
    const resp = await BeEspectroService.searchUsers(busca.value)
    resultadosBusca.value = resp.data.map((u) => ({ ...u, selecionado: false }))
    estado.value = 'busca'
  } catch (err) {
    console.error('Erro ao buscar pessoas:', err)
  }
}

function selecionarPessoa(pessoa) {
  pessoaSelecionada.value = pessoa
  estado.value = 'adicionar'
}

async function salvarPessoa() {
  if (!pessoaSelecionada.value) return
  try {
    await BeEspectroService.CreateMyCircle(user.value.email, {
      userEmail: user.value.email,
      email: pessoaSelecionada.value.email,
      name: pessoaSelecionada.value.name,
      nickName: parentesco.value,
      photo: pessoaSelecionada.value.photo || '',
    })
    parentesco.value = ''
    pessoaSelecionada.value = null
    estado.value = 'lista'
    carregarCirculo()
  } catch (err) {
    console.error('Erro ao salvar pessoa no círculo:', err)
  }
}

function novoContato() {
  estado.value = 'busca'
}

function goToPerfil() {
  router.push('/meuPerfil')
}
</script>

<style scoped>
.top-section {
  background-color: var(--system-color);
  height: 25vh;
  border-bottom-left-radius: 40px;
  border-bottom-right-radius: 40px;
  position: relative;
}

.page-wrapper {
  margin-top: -12.5vh;
  display: flex;
  justify-content: center;
}

.profile-card {
  border-radius: 20px;
  background: white;
  width: 100%;
  max-width: 400px;
  position: relative;
  padding-top: 60px;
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
}

.avatar-floating img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 50%;
}

.dados-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: bold;
  font-size: 14px;
  padding: 16px;
  color: #000;
}

.q-item {
  background-color: #eaf4fb;
  border-radius: 12px;
  margin: 8px 16px;
  padding: 8px;
}

.avatar-item {
  width: 40px;
  height: 40px;
  background-color: #d6eaf8;
  border-radius: 50%;
}

.nome {
  font-weight: bold;
  color: #000;
}

.funcao {
  font-size: 12px;
  color: #666;
}

.botao-adicionar {
  display: flex;
  justify-content: flex-end;
  padding: 16px;
}

.botao-adicionar .q-btn {
  border-radius: 20px;
}
</style>
