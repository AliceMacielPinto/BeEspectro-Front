<template>
  <q-page class="q-pa-md">
    <!-- Cabeçalho -->
    <div class="row items-center q-mb-md">
      <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
      <div class="text-h6 q-ml-sm text-bold">NOVA META</div>
      <q-space />
    </div>

    <!-- Seleção de dono da meta -->
    <div class="q-mb-md">
      <div class="text-subtitle2 text-primary q-mb-xs">Atribuir meta para:</div>
      <q-select
        v-model="selectedOwner"
        :options="userOptions"
        option-label="label"
        option-value="email"
        label="Escolha o usuário"
        outlined
        dense
        emit-value
        map-options
      />
    </div>

    <!-- Formulário -->
    <q-form @submit.prevent="saveGoal" class="q-mt-md">
      <q-input v-model="goal.title" label="Título" outlined dense class="q-mb-md" />
      <q-input v-model="goal.objective" label="Objetivo" outlined dense class="q-mb-md" />

      <div class="q-mb-md">
        <div class="text-subtitle2 text-primary q-mb-xs">Opções:</div>

        <!-- Loop de opções -->
        <div
          v-for="(opt, index) in goal.options"
          :key="index"
          class="row items-center q-mb-sm q-col-gutter-sm"
        >
          <q-input v-model="opt.label" label="Descrição da opção" outlined dense class="col-6" />
          <q-select
            v-model="opt.value"
            :options="ratingValues"
            label="Valor (1-5)"
            outlined
            dense
            class="col-4"
            emit-value
            map-options
          />
          <q-btn flat round dense color="negative" icon="delete" @click="removeOption(index)" />
        </div>

        <q-btn
          :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
          label="Adicionar opção"
          flat
          icon="add"
          class="q-mt-sm"
          @click="addOption"
        />
      </div>

      <div class="text-center q-mt-md">
        <q-btn
          type="submit"
          :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
          label="Salvar"
          rounded
          class="q-px-xl"
        />
      </div>
    </q-form>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import BeEspectroService from 'src/services/BeEspectroService'

const $q = useQuasar()
const router = useRouter()

// Escala 1 a 5
const ratingValues = [
  { label: '1 - Muito ruim', value: 1 },
  { label: '2 - Ruim', value: 2 },
  { label: '3 - Neutro', value: 3 },
  { label: '4 - Bom', value: 4 },
  { label: '5 - Excelente', value: 5 },
]

const goal = ref({
  title: '',
  objective: '',
  options: [{ label: '', value: 3 }],
})

const userOptions = ref([])
const selectedOwner = ref('')

// Carrega o círculo do usuário logado
onMounted(async () => {
  const currentEmail = localStorage.getItem('email')
  try {
    const resp = await BeEspectroService.GetMyCircle(currentEmail)
    userOptions.value = [
      { label: 'Eu mesmo', email: currentEmail },
      ...resp.data.map((p) => ({
        label: `${p.name} (${p.nickName || 'sem parentesco'})`,
        email: p.email,
      })),
    ]
    selectedOwner.value = currentEmail
  } catch (err) {
    console.error('Erro ao carregar círculo:', err)
    userOptions.value = [{ label: 'Eu mesmo', email: currentEmail }]
    selectedOwner.value = currentEmail
  }
})

// Adicionar e remover opções
function addOption() {
  goal.value.options.push({ label: '', value: 3 })
}

function removeOption(index) {
  goal.value.options.splice(index, 1)
}

// Salvar meta
function saveGoal() {
  if (!goal.value.title || !goal.value.objective) {
    $q.notify({
      type: 'negative',
      message: 'Por favor, preencha o título e o objetivo.',
      position: 'top',
      icon: 'warning',
    })
    return
  }

  const currentUser = localStorage.getItem('email')
  const ownerEmail = selectedOwner.value || currentUser

  // Limpa opções vazias
  goal.value.options = goal.value.options.filter((opt) => opt.label.trim() !== '')
  if (!goal.value.options.length) {
    $q.notify({
      type: 'warning',
      message: 'Adicione pelo menos uma opção.',
      position: 'top',
      icon: 'priority_high',
    })
    return
  }

  const storedGoals = JSON.parse(localStorage.getItem('goals')) || []
  storedGoals.push({
    title: goal.value.title,
    description: goal.value.objective,
    ownerEmail,
    createdBy: currentUser,
  })
  localStorage.setItem('goals', JSON.stringify(storedGoals))

  // Cria também o card
  const storedCards = JSON.parse(localStorage.getItem('customDailyCards')) || []
  storedCards.push({
    title: goal.value.title,
    description: goal.value.objective,
    ownerEmail,
    createdBy: currentUser,
    score: 0,
    color: '#F5F5F5',
    visible: true,
    expanded: false,
    selectedOptions: [],
    singleSelect: true,
    options: goal.value.options.map((opt) => ({
      label: opt.label,
      value: `${opt.value}_${opt.label}`,
      numericValue: Number(opt.value),
    })),
  })
  localStorage.setItem('customDailyCards', JSON.stringify(storedCards))

  $q.notify({
    type: 'positive',
    message:
      ownerEmail === currentUser
        ? 'Meta criada com sucesso!'
        : 'Meta criada e atribuída a outro usuário.',
    position: 'top',
    icon: 'check_circle',
  })

  router.push('/diario')
}
</script>

<style scoped>
.text-primary {
  color: #007bba !important;
}
</style>
