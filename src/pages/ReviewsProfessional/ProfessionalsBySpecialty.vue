<template>
  <q-page padding>
    <!-- Voltar -->
    <q-btn
      flat
      dense
      icon="arrow_back"
      label="Voltar"
      class="q-mb-md text-subtitle1"
      @click="$router.push('/professionals')"
    />

    <!-- Título -->
    <h5 class="text-primary text-bold">PROFISSIONAIS</h5>

    <!-- Campo de Busca -->
    <q-input
      v-model="search"
      placeholder="Busque por profissionais"
      outlined
      dense
      class="q-mb-md bg-grey-2"
    >
      <template v-slot:append>
        <q-icon name="search" />
      </template>
    </q-input>

    <!-- Especialidade -->
    <div class="text-body1 text-bold text-black q-mb-md">
      {{ specialty }}
    </div>

    <!-- Lista de profissionais filtrados -->
    <div v-if="filteredProfessionals.length > 0">
      <q-card
        v-for="prof in filteredProfessionals"
        :key="prof.professionalId"
        class="q-mb-md bg-primary"
      >
        <q-card-section horizontal class="items-center q-px-md">
          <!-- Dados do profissional -->
          <div class="col">
            <!-- Nome + Ícone -->
            <div class="row items-center text-h6 text-bold text-white">
              <q-icon
                :name="getSpecialtyIcon(prof.specialty)"
                class="q-mr-sm"
                size="20px"
                color="white"
              />
              {{ prof.name }}
            </div>

            <!-- Dados -->
            <div class="q-mt-sm">
              <div class="text-body2 text-black">{{ prof.yearsExperience }}</div>
              <div class="text-body2 text-black">{{ prof.city }}</div>
              <div class="text-body2 text-black">{{ prof.address }}</div>
            </div>

            <!-- Estrelas (nota média) + quantidade -->
            <div class="row items-center q-mt-sm">
              <q-rating
                :model-value="calculateAverage(prof.reviews)"
                max="5"
                size="20px"
                color="yellow"
                readonly
              />
              <span class="text-white q-ml-sm"> ({{ prof.reviews?.length || 0 }}) </span>
            </div>
          </div>

          <!-- Foto + CRM + Botão Avaliar -->
          <div class="column items-center q-ml-md">
            <!-- Foto -->
            <q-avatar size="90px" square class="q-mt-md">
              <img :src="prof.photoUrl" />
            </q-avatar>

            <!-- CRM -->
            <div class="text-body2 q-mt-xs text-black">
              <strong>CRM:</strong> {{ prof.crm || 'N/A' }}
            </div>

            <!-- Botão Avaliar -->
            <q-btn
              label="Avaliar"
              color="white"
              text-color="primary"
              rounded
              unelevated
              class="q-mt-md q-mb-md q-px-md"
              @click="openReviewModal(prof)"
            />
          </div>
        </q-card-section>
      </q-card>
    </div>

    <!-- Caso não tenha profissionais -->
    <div v-else class="text-grey text-center q-mt-lg">
      Nenhum profissional encontrado para esta especialidade.
    </div>

    <!-- Modal de Avaliação -->
    <q-dialog v-model="showReviewModal">
      <q-card style="max-width: 500px; width: 100%">
        <q-card-section>
          <div class="text-h6">
            Avaliar {{ selectedProfessional?.name }}
            <span v-if="selectedProfessional?.reviews">
              ({{ selectedProfessional?.reviews.length }} avaliações)
            </span>
          </div>
        </q-card-section>

        <q-separator />

        <q-card-section>
          <!-- Avaliações existentes -->
          <div v-for="(review, idx) in selectedProfessional?.reviews" :key="idx" class="q-mb-md">
            <div class="row items-center q-mb-xs">
              <q-avatar size="32px" color="grey-4" class="q-mr-sm" />
              <div>
                <div class="text-subtitle2">Usuário {{ review.userId }}</div>
                <q-rating
                  :model-value="review.rating"
                  max="5"
                  size="18px"
                  color="yellow"
                  readonly
                />
              </div>
            </div>
            <div class="text-body2 q-ml-lg">{{ review.comment }}</div>
            <q-separator spaced />
          </div>

          <!-- Nova avaliação -->
          <div>
            <q-rating v-model="newStars" max="5" size="24px" color="yellow" />
            <q-input
              v-model="newReview"
              type="textarea"
              label="Escreva sua avaliação"
              filled
              autogrow
              class="q-mt-sm"
            />
          </div>
        </q-card-section>

        <!-- Botões -->
        <q-card-actions align="right">
          <q-btn flat label="Cancelar" color="black" v-close-popup />
          <q-btn
            label="Avaliar"
            color="primary"
            class="q-px-md q-py-xs"
            rounded
            @click="submitReview"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useQuasar } from 'quasar'
import professionalService from 'src/services/professionalService'
import BeEspectroService from 'src/services/BeEspectroService'

const $q = useQuasar()

const search = ref('')
const professionals = ref([])

const showReviewModal = ref(false)
const selectedProfessional = ref(null)
const newReview = ref('')
const newStars = ref(0)

const specialties = ref([
  { icon: 'fa-solid fa-heart-pulse', label: 'Cardiologista' },
  { icon: 'fa-solid fa-tooth', label: 'Dentista' },
  { icon: 'fa-solid fa-person-walking', label: 'Fisioterapeuta' },
  { icon: 'fa-solid fa-ear-listen', label: 'Fonoaudiólogo' },
  { icon: 'fa-solid fa-apple-whole', label: 'Nutricionista' },
  { icon: 'fa-solid fa-baby', label: 'Pediatra' },
  { icon: 'fa-solid fa-graduation-cap', label: 'Psicopedagogo' },
  { icon: 'fa-solid fa-brain', label: 'Psicólogo' },
  { icon: 'fa-solid fa-user-doctor', label: 'Psiquiatra' },
  { icon: 'fa-solid fa-hand-holding-heart', label: 'Terapeuta' },
  { icon: 'fa-solid fa-people-group', label: 'Assistente Social' },
])

function getSpecialtyIcon(label) {
  const match = specialties.value.find((s) => s.label === label)
  return match ? match.icon : 'fa-solid fa-user-doctor'
}

function calculateAverage(reviews) {
  if (!reviews || reviews.length === 0) return 0
  const total = reviews.reduce((sum, r) => sum + r.rating, 0)
  return total / reviews.length
}

// Filtragem por especialidade da rota
const route = useRoute()

function normalize(text) {
  return text
    ? text
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
    : ''
}

function deslugify(slug) {
  return slug.replace(/-/g, ' ')
}

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase()
}

const specialtySlug = route.params.specialty
const specialty = ref(capitalize(deslugify(specialtySlug)))

const currentUser = ref(null)

onMounted(async () => {
  const email = localStorage.getItem('email')
  currentUser.value = await BeEspectroService.getUser(email)

  try {
    const res = await professionalService.GetAllMedicos()
    const data = Array.isArray(res.data) ? res.data : [] // garante que seja array
    professionals.value = data.filter((p) => normalize(p.specialty) === normalize(specialty.value))
  } catch (err) {
    console.error('Erro ao carregar profissionais:', err)
  }
})

const filteredProfessionals = computed(() => {
  if (!search.value) return professionals.value
  const term = normalize(search.value)
  return professionals.value.filter((p) => normalize(p.name).includes(term))
})

function openReviewModal(prof) {
  selectedProfessional.value = prof
  showReviewModal.value = true
}

async function submitReview() {
  try {
    if (newReview.value.trim()) {
      await professionalService.AddReview(selectedProfessional.value.id, {
        userId: 1,
        rating: newStars.value,
        comment: newReview.value,
      })
      selectedProfessional.value.reviews.push({
        userId: 1,
        rating: newStars.value,
        comment: newReview.value,
      })
      $q.notify({
        type: 'positive',
        message: 'Avaliação enviada com sucesso!',
        position: 'top',
      })
      newReview.value = ''
      newStars.value = 0
      showReviewModal.value = false
    }
  } catch (err) {
    console.error('❌  Erro ao salvar avaliação:', err)
    $q.notify({
      type: 'negative',
      message: 'Erro ao salvar avaliação!',
      position: 'top',
    })
  }
}
</script>
