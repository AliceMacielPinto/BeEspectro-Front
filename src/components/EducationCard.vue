<template>
  <q-card class="bg-grey-2" style="border-radius: 10px; overflow: hidden; margin-bottom: 25px">
    <q-card-section>
      <div class="row q-col-gutter-md items-start">
        <!-- Coluna do vídeo -->
        <div v-if="showVideoPreview" class="col-12 col-md-5">
          <div class="video-wrapper">
            <!-- iframe direto (sem API JS) para evitar tela preta -->
            <iframe
              :src="getYouTubeEmbedUrl(content.url)"
              frameborder="0"
              allowfullscreen
              class="video-iframe"
            ></iframe>
          </div>

          <!-- Progresso abaixo do vídeo -->
          <div class="q-mt-md">
            <div class="row items-center justify-between q-mb-xs">
              <div class="text-subtitle2 text-primary text-bold">Progresso</div>
              <div class="text-caption text-grey">{{ Math.round(progressValue * 100) }}%</div>
            </div>
            <q-linear-progress
              :value="progressValue"
              :color="progressValue >= 1 ? 'green' : 'primary'"
              size="10px"
              rounded
            />
            <div class="row items-center justify-between q-mt-xs">
              <div class="text-caption text-grey">
                {{ progressValue >= 1 ? 'Concluído - 100%' : 'Em andamento' }}
              </div>
              <q-btn
                v-if="progressValue >= 1"
                color="primary"
                label="Gerar Certificado"
                no-caps
                unelevated
                dense
                rounded
                @click="generateCertificate(content.id)"
              />
            </div>
          </div>
        </div>

        <!-- Coluna das informações -->
        <div :class="showVideoPreview ? 'col-12 col-md-7' : 'col-12'">
          <!-- Cabeçalho -->
          <div class="row items-center justify-between q-mb-xs">
            <div>
              <div class="text-h6 text-primary">{{ content.title }}</div>
              <div class="text-caption text-grey">
                {{ content.author }} • {{ content.contentType }}
              </div>
            </div>
            <q-btn
              flat
              dense
              round
              icon="favorite"
              :color="isFavoriteLocal ? 'red' : 'grey'"
              @click="onFavoriteClick"
            />
          </div>

          <!-- Descrição -->
          <div class="text-body2 q-mt-sm text-grey-8">
            {{ content.description }}
          </div>

          <!-- Tags -->
          <div v-if="content.tags" class="q-mt-sm">
            <q-badge v-for="t in parsedTags" :key="t" color="primary" class="q-mr-xs q-mb-xs">
              {{ t }}
            </q-badge>
          </div>

          <!-- Avaliações -->
          <div class="q-mt-md">
            <div class="row items-center q-gutter-xs">
              <q-icon
                v-for="star in 5"
                :key="star"
                name="star"
                size="22px"
                :color="star <= Math.round(content.averageRating || 0) ? 'amber' : 'grey-5'"
              />
              <span class="text-bold text-primary q-ml-sm">
                {{ content.averageRating?.toFixed(1) || '0.0' }}
              </span>
              <span class="text-grey q-ml-xs">({{ content.totalReviews || 0 }})</span>
            </div>

            <div class="row justify-start q-gutter-sm q-mt-xs">
              <q-btn flat no-caps color="primary" label="Avaliar" dense @click="toggleEvaluation" />
              <q-btn
                flat
                no-caps
                color="primary"
                label="Ver Avaliações"
                dense
                @click="toggleReviews"
              />
            </div>
          </div>

          <!-- Avaliação -->
          <q-slide-transition>
            <div
              v-show="showEvaluation"
              class="q-mt-sm q-pa-sm bg-grey-1"
              style="border-radius: 8px"
            >
              <q-input
                v-model="comment"
                type="textarea"
                placeholder="Deixe seu comentário..."
                dense
                outlined
                autogrow
                class="q-mb-sm"
              />
              <div class="row items-center q-gutter-xs q-mb-sm">
                <q-icon
                  v-for="star in 5"
                  :key="star"
                  name="star"
                  size="24px"
                  :color="star <= rating ? 'amber' : 'grey-5'"
                  class="cursor-pointer"
                  @click="setRating(star)"
                />
              </div>
              <q-btn
                color="primary"
                label="Enviar Avaliação"
                no-caps
                unelevated
                class="q-ml-auto"
                @click="submitRating"
              />
            </div>
          </q-slide-transition>

          <!-- Lista de Avaliações -->
          <q-slide-transition>
            <div v-show="showReviews" class="q-mt-sm q-pa-sm bg-grey-1" style="border-radius: 8px">
              <template v-if="reviews.length > 0">
                <div v-for="r in reviews" :key="r.userEmail + r.lastAccess" class="q-mb-sm">
                  <div class="text-bold text-primary">{{ r.userEmail }}</div>
                  <div>
                    <q-icon
                      v-for="s in 5"
                      :key="s"
                      name="star"
                      size="16px"
                      :color="s <= r.rating ? 'amber' : 'grey-5'"
                    />
                  </div>
                  <div class="text-body2">{{ r.comment }}</div>
                  <q-separator class="q-my-sm" />
                </div>
              </template>
              <template v-else>
                <div class="text-grey text-caption">Nenhuma avaliação disponível.</div>
              </template>
            </div>
          </q-slide-transition>
        </div>
      </div>
    </q-card-section>
  </q-card>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import EducationService from 'src/services/EducationService'
import { useQuasar } from 'quasar'

const $q = useQuasar()
const props = defineProps({ content: { type: Object, required: true } })
const emit = defineEmits(['favorite'])
const userEmail = localStorage.getItem('email') || 'teste@teste.com'

const isFavoriteLocal = ref(!!props.content?.isFavorite)
watch(
  () => props.content,
  (val) => (isFavoriteLocal.value = !!val?.isFavorite),
  { immediate: true },
)

const parsedTags = computed(() =>
  (props.content?.tags || '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean),
)

const progressValue = ref(props.content.progressValue || 0)
watch(
  () => props.content.progressValue,
  (val) => (progressValue.value = val || 0),
)

//✅ Detectar se é vídeo YouTube
const showVideoPreview = computed(() => isVideo(props.content))
const isVideo = (c) => {
  const url = (c.url || '').toLowerCase()
  return url.includes('youtube.com') || url.includes('youtu.be')
}

// ✅ Gerar link embedado (para iframe)
const getYouTubeEmbedUrl = (url) => {
  if (!url) return ''
  const id = extractYouTubeId(url)
  return id ? `https://www.youtube.com/embed/${id}?rel=0&modestbranding=1` : ''
}

const extractYouTubeId = (url) => {
  const match = url.match(/(?:v=|youtu\.be\/)([^&]+)/)
  return match ? match[1] : null
}

const rating = ref(0)
const comment = ref('')
const showEvaluation = ref(false)
const showReviews = ref(false)
const reviews = ref([])

const setRating = (star) => (rating.value = star)
const toggleEvaluation = () => {
  showEvaluation.value = !showEvaluation.value
  showReviews.value = false
}
const toggleReviews = async () => {
  showReviews.value = !showReviews.value
  showEvaluation.value = false
  if (showReviews.value) await loadReviews()
}

const loadReviews = async () => {
  try {
    const res = await EducationService.GetEducation(props.content.id)
    reviews.value = res.data.reviews || []
  } catch {
    $q.notify({ type: 'negative', message: 'Erro ao carregar avaliações.' })
  }
}

const submitRating = async () => {
  try {
    await EducationService.RateEducation(props.content.id, {
      userEmail,
      rating: rating.value,
      comment: comment.value,
    })
    $q.notify({ type: 'positive', message: 'Avaliação enviada!' })
    showEvaluation.value = false
    await loadReviews()
  } catch {
    $q.notify({ type: 'negative', message: 'Erro ao enviar avaliação.' })
  }
}

const onFavoriteClick = () => {
  isFavoriteLocal.value = !isFavoriteLocal.value
  emit('favorite', props.content.id)
}

const generateCertificate = async (id) => {
  try {
    const res = await EducationService.GenerateCertificate(id, userEmail)
    const baseUrl =
      window.location.hostname === 'localhost'
        ? 'https://localhost:7238'
        : 'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net'
    const fullUrl = `${baseUrl}${res.data.url}?v=${Date.now()}`
    window.open(fullUrl, '_blank')
    $q.notify({ type: 'positive', message: 'Certificado gerado e aberto com sucesso!' })
  } catch {
    $q.notify({ type: 'negative', message: 'Erro ao gerar certificado.' })
  }
}
</script>

<style scoped>
.video-wrapper {
  position: relative;
  width: 100%;
  padding-bottom: 56.25%; /* proporção 16:9 */
  height: 0;
  border-radius: 8px;
  overflow: hidden;
  background-color: #000;
}

.video-iframe {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border: none;
}
</style>
