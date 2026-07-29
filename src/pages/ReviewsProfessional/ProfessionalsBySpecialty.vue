<template>
  <q-page padding>
    <!-- Voltar -->
    <div class="row items-center q-mb-md">
      <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
      <span class="text-bold text-h6 q-ml-sm">{{ specialty }}</span>
    </div>
    <!-- Campo de Busca em cápsula -->
    <q-input
      v-model="search"
      placeholder="Busque por profissionais..."
      outlined
      dense
      rounded
      class="q-mb-md search-capsule"
    >
      <template v-slot:append>
        <q-icon name="search" />
      </template>
    </q-input>

    <!-- Lista de profissionais filtrados -->
    <div v-if="loading" class="text-center q-mt-xl">
      <q-spinner-dots color="primary" size="50px" />
      <div>Carregando profissionais...</div>
    </div>

    <div v-else-if="filteredProfessionals.length > 0">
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
            <q-avatar size="80px" class="q-mt-sm">
              <img :src="prof.photoUrl" />
            </q-avatar>

            <!-- CRM -->
            <div class="text-body2 q-mt-xs text-black">
              <strong>CRM:</strong> {{ prof.crm || 'N/A' }}
            </div>

            <!-- Botão Avaliar (clean) -->
            <q-btn
              label="Avaliar"
              color="white"
              text-color="primary"
              unelevated
              class="q-mt-md q-mb-md evaluate-btn"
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
                <div class="text-subtitle2">{{ review.NameReview }}</div>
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
const loading = ref(true)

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
    const data = Array.isArray(res.data) ? res.data : []

    const filtered = data.filter((p) => normalize(p.specialty) === normalize(specialty.value))
    console.log('MEDICOS: ', filtered)

    const professionalsWithReviews = await Promise.all(
      filtered.map(async (prof) => {
        try {
          const reviewRes = await professionalService.GetReviews(prof.id)
          prof.reviews = Array.isArray(reviewRes.data)
            ? reviewRes.data.map((r) => ({
                ...r,
                NameReview: r.NameReview && r.NameReview.trim() !== '' ? r.NameReview : 'Anônimo',
              }))
            : []
        } catch (err) {
          console.error(`Erro ao carregar reviews do ${prof.name}:`, err)
          prof.reviews = []
        }
        return prof
      }),
    )

    professionals.value = professionalsWithReviews
  } catch (err) {
    console.error('Erro ao carregar profissionais:', err)
  } finally {
    loading.value = false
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
    if (!newReview.value.trim()) return

    const email = localStorage.getItem('email')
    const user = await BeEspectroService.getUser(email)
    const userName = user?.Name || 'Usuário'

    const reviewData = {
      userId: user?.id || 1,
      NameReview: userName,
      rating: newStars.value,
      comment: newReview.value,
    }

    await professionalService.AddReview(selectedProfessional.value.id, reviewData)

    selectedProfessional.value.reviews.push(reviewData)

    $q.notify({
      type: 'positive',
      message: 'Avaliação enviada com sucesso!',
      position: 'top',
    })

    newReview.value = ''
    newStars.value = 0
    showReviewModal.value = false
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

<style scoped>
/* busca em formato cápsula */
.search-capsule :deep(.q-field__control) {
  border-radius: 999px !important;
  background: #ffffff !important;
}

/* botão Avaliar mais clean */
.evaluate-btn {
  border-radius: 999px !important;
  padding: 4px 18px;
  font-weight: 600;
  border: 1px solid #ffffff;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.18);
}

.evaluate-btn:hover {
  background: rgba(255, 255, 255, 0.15);
}
</style>
