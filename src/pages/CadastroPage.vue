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

          <q-form ref="registerForm" @submit.prevent="cadastrar">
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
                <q-input
                  v-model="form.password"
                  type="password"
                  label="Senha"
                  outlined
                  dense
                  :rules="[validaSenha]"
                />
                <q-card class="q-mt-md" flat bordered v-if="form.password.length > 0">
                  <q-card-section>
                    <div class="text-subtitle2 q-mb-xs">A senha deve conter:</div>
                    <q-list dense>
                      <q-item>
                        <q-item-section avatar>
                          <q-icon
                            :name="passwordChecklist.min8Chars ? 'check' : 'close'"
                            :color="passwordChecklist.min8Chars ? 'green' : 'red'"
                          />
                        </q-item-section>
                        <q-item-section>Pelo menos 8 caracteres</q-item-section>
                      </q-item>
                      <q-item>
                        <q-item-section avatar>
                          <q-icon
                            :name="passwordChecklist.hasUppercase ? 'check' : 'close'"
                            :color="passwordChecklist.hasUppercase ? 'green' : 'red'"
                          />
                        </q-item-section>
                        <q-item-section>Pelo menos uma letra maiúscula</q-item-section>
                      </q-item>
                      <q-item>
                        <q-item-section avatar>
                          <q-icon
                            :name="passwordChecklist.hasLowercase ? 'check' : 'close'"
                            :color="passwordChecklist.hasLowercase ? 'green' : 'red'"
                          />
                        </q-item-section>
                        <q-item-section>Pelo menos uma letra minúscula</q-item-section>
                      </q-item>
                      <q-item>
                        <q-item-section avatar>
                          <q-icon
                            :name="passwordChecklist.hasNumber ? 'check' : 'close'"
                            :color="passwordChecklist.hasNumber ? 'green' : 'red'"
                          />
                        </q-item-section>
                        <q-item-section>Pelo menos um número</q-item-section>
                      </q-item>
                      <q-item>
                        <q-item-section avatar>
                          <q-icon
                            :name="passwordChecklist.hasSpecialChar ? 'check' : 'close'"
                            :color="passwordChecklist.hasSpecialChar ? 'green' : 'red'"
                          />
                        </q-item-section>
                        <q-item-section>Pelo menos um caractere especial</q-item-section>
                      </q-item>
                    </q-list>
                  </q-card-section>
                </q-card>
              </div>

              <div class="col-12 col-md-12">
                <q-input
                  v-model="form.confirmPassword"
                  type="password"
                  label="Confirmar Senha"
                  outlined
                  dense
                  :rules="[validaConfirmaSenha]"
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
import { ref, computed, watch } from 'vue'
import { useQuasar } from 'quasar'
import BeEspectroService from 'src/services/BeEspectroService'

const $q = useQuasar()

const registerForm = ref(null)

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
  roleSelection: '',
  speciality: '',
})

// Checklist de requisitos da senha
const passwordChecklist = ref({
  min8Chars: false,
  hasUppercase: false,
  hasLowercase: false,
  hasNumber: false,
  hasSpecialChar: false,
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

const familyOptions = computed(() => ['Mãe', 'Pai', 'Avó', 'Avô', 'Irmão', 'Cuidador', 'Outro'])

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

// Função para atualizar a checklist da senha
const updatePasswordChecklist = (val) => {
  if (!val) {
    // Reseta a checklist se o campo estiver vazio
    passwordChecklist.value = {
      min8Chars: false,
      hasUppercase: false,
      hasLowercase: false,
      hasNumber: false,
      hasSpecialChar: false,
    }
    return
  }

  // Atualiza cada requisito individualmente
  passwordChecklist.value.min8Chars = val.length >= 8
  passwordChecklist.value.hasUppercase = /[A-Z]/.test(val)
  passwordChecklist.value.hasLowercase = /[a-z]/.test(val)
  passwordChecklist.value.hasNumber = /\d/.test(val)
  passwordChecklist.value.hasSpecialChar = /[@#$!%*?&._-]/.test(val)
}

// Validação de senha - agora a função `validaSenha` é mais simples
const validaSenha = () => {
  if (
    passwordChecklist.value.min8Chars &&
    passwordChecklist.value.hasUppercase &&
    passwordChecklist.value.hasLowercase &&
    passwordChecklist.value.hasNumber &&
    passwordChecklist.value.hasSpecialChar
  ) {
    return true
  }
  return 'A senha não cumpre todos os requisitos.'
}

// Validação de confirmação de senha
const validaConfirmaSenha = (val) => {
  if (!val) {
    return 'Confirme sua senha'
  }
  if (val !== form.value.password) {
    return 'As senhas não coincidem'
  }
  return true
}

// Observar a senha para atualizar a checklist
watch(
  () => form.value.password,
  (newVal) => {
    updatePasswordChecklist(newVal)
  },
)

const cadastrar = async () => {
  if (!registerForm.value.validate()) {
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
