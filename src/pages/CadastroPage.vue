<template>
  <q-layout view="lHh Lpr lFf">
    <q-page-container>
      <q-page class="flex flex-center">
        <q-card class="q-pa-xl shadow-2 rounded-borders" style="width: 100%; max-width: 800px">
          <div class="text-center">
            <img src="src/assets/logo_espectro.png" alt="Logo Espectro" style="height: 80px" />
            <div class="text-h5 q-mt-md">Crie sua conta</div>
            <q-separator class="q-my-md" />
          </div>

          <q-form @submit.prevent="cadastrar">
            <div class="row q-gutter-y-md q-gutter-x-lg">
              <div class="col-12 col-md-12">
                <q-input v-model="form.name" label="Primeiro Nome" outlined dense />
              </div>
              <div class="col-12 col-md-12">
                <q-input v-model="form.lastName" label="Sobrenome" outlined dense />
              </div>
              <div class="col-12 col-md-12">
                <q-input v-model="form.dateOfBirth" label="Data de Nascimento" outlined dense />
              </div>
              <div class="col-12 col-md-12">
                <q-input v-model="form.email" label="E-mail" outlined dense type="email" />
              </div>
              <div class="col-12 col-md-12">
                <q-input v-model="form.cpf" label="CPF" outlined dense />
              </div>
              <div class="col-12 col-md-12">
                <q-input v-model="form.phoneNumber" label="Celular" outlined dense />
              </div>
              <div class="col-12 col-md-12">
                <q-input v-model="form.phone" label="Telefone" outlined dense />
              </div>
              <div class="col-12 col-md-12" v-if="isSaude">
                <q-input v-model="form.crm" label="CRM" outlined dense />
              </div>
              <div class="col-12 col-md-12" v-if="isSaude || isEducacao">
                <q-select
                  v-model="form.speciality"
                  label="Tipo de Profissional"
                  outlined
                  dense
                  :options="profOptions"
                />
              </div>
              <div class="col-12 col-md-12" v-if="isCuidador">
                <q-select
                  v-model="form.legalGuardian"
                  label="Tipo de Parentesco"
                  outlined
                  dense
                  :options="familyOptions"
                />
              </div>
              <div class="col-12 col-md-12">
                <q-input v-model="form.password" label="Senha" type="password" outlined dense />
              </div>
              <div class="col-12 col-md-12">
                <q-input
                  v-model="form.confirmPassword"
                  label="Confirmar Senha"
                  type="password"
                  outlined
                  dense
                />
              </div>
            </div>

            <div class="q-my-lg">
              <div class="text-subtitle2 q-mb-sm">Selecione seu perfil:</div>
              <q-checkbox
                :model-value="form.roleSelection === 'Saude'"
                @update:model-value="setRole('Saude', $event)"
                label="Profissional da Saúde"
              />
              <q-checkbox
                :model-value="form.roleSelection === 'Educacao'"
                @update:model-value="setRole('Educacao', $event)"
                label="Profissional da Educação"
              />
              <q-checkbox
                :model-value="form.roleSelection === 'TEA'"
                @update:model-value="setRole('TEA', $event)"
                label="Pessoa com TEA"
              />
              <q-checkbox
                :model-value="form.roleSelection === 'Cuidador'"
                @update:model-value="setRole('Cuidador', $event)"
                label="Familiar / Cuidador"
              />
            </div>

            <q-btn label="Cadastre-se" color="primary" class="full-width" type="submit" />
          </q-form>
        </q-card>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { ref } from 'vue'
import { useQuasar } from 'quasar'
import { computed } from 'vue'
import BeEspectroService from 'src/services/BeEspectroService'

const $q = useQuasar()

const form = ref({
  name: '',
  lastName: '',
  email: '',
  cpf: '',
  phoneNumber: '',
  phone: '',
  legalGuardian: '',
  password: '',
  confirmPassword: '',
  typeOfUser: 0,
  authorizesDataSharing: false,
  photo: '',
  dateOfBirth: '',
  authotizationDate: '',
  dateCreation: '',
  roleSelection: '', // ["TEA", "Cuidador", "Saude", "Educacao"]
})

// Opções dinâmicas
const profOptions = computed(() => {
  if (isSaude.value) {
    return [
      'Psicólogo',
      'Fonoaudiólogo',
      'Psiquiatra',
      'Neuropediatra',
      'Terapeuta Ocupacional',
      'Outro',
    ]
  }
  if (isEducacao.value) {
    return ['Pedagogo', 'Professor', 'Coordenador Pedagógico', 'Diretor', 'Outro']
  }
  return []
})

const familyOptions = computed(() => {
  return ['Mãe', 'Pai', 'Avó', 'Avô', 'Irmão', 'Cuidador', 'Outro']
})

const setRole = (role, checked) => {
  form.value.roleSelection = checked ? role : ''
}

const isSaude = computed(() => form.value.roleSelection === 'Saude')
const isEducacao = computed(() => form.value.roleSelection === 'Educacao')
const isCuidador = computed(() => form.value.roleSelection === 'Cuidador')

const mapearTypeOfUser = () => {
  switch (form.value.roleSelection) {
    case 'TEA':
      return 1
    case 'Cuidador':
      return 2
    case 'Saude':
      return 3
    case 'Educacao':
      return 4
    default:
      return 0
  }
}

const formatDateToISO = (dateStr) => {
  if (!dateStr) return null
  const [day, month, year] = dateStr.split('/')
  return new Date(`${year}-${month}-${day}T00:00:00Z`).toISOString()
}

const cadastrar = async () => {
  if (form.value.password !== form.value.confirmPassword) {
    $q.notify({ type: 'negative', message: 'As senhas não coincidem' })
    return
  }

  const user = {
    userId: 0,
    name: form.value.name,
    lastName: form.value.lastName,
    email: form.value.email,
    cpf: form.value.cpf,
    phoneNumber: form.value.phoneNumber,
    phone: form.value.phone,
    legalGuardian: form.value.legalGuardian || '',
    password: form.value.password,
    loginUser: form.value.email,
    typeOfUser: mapearTypeOfUser(),
    authorizesDataSharing: form.value.authorizesDataSharing ? 1 : 0,
    photo: form.value.photo || '',
    dateOfBirth: formatDateToISO(form.value.dateOfBirth),
    speciality: form.value.speciality,
    authotizationDate: new Date().toISOString(),
    dateCreation: new Date().toISOString(),
  }

  try {
    console.log('USER: ', user)
    await BeEspectroService.createUser(user)
    $q.notify({ type: 'positive', message: 'Cadastro realizado com sucesso!' })
  } catch (error) {
    console.error(error)
    $q.notify({ type: 'negative', message: 'Erro ao cadastrar. Verifique os dados.' })
  }
}
</script>

<style scoped>
.rounded-borders {
  border-radius: 12px;
}
</style>
