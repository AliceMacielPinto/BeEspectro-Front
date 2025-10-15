<template>
  <q-card
    class="bg-grey-2 q-mb-lg article-card"
    style="border-radius: 8px; position: relative; overflow: visible"
  >
    <!-- Botão de anexo -->
    <q-btn
      v-if="content.filePath || content.url || content.imageFile"
      dense
      flat
      class="q-px-sm"
      style="
        position: absolute;
        top: -18px;
        left: 12px;
        border: 1px solid #2196f3;
        border-radius: 6px;
        z-index: 10;
      "
      @click="confirmOpenAttachment"
    >
      <span class="text-primary text-bold">VER ANEXO</span>
      <q-icon name="attach_file" color="primary" size="16px" class="q-ml-xs" />
    </q-btn>

    <!-- Conteúdo -->
    <q-card-section>
      <div class="row items-center justify-between">
        <div>
          <div class="text-h6 text-primary">{{ content.title }}</div>
          <div class="text-caption text-grey">
            {{ content.author || 'Autor desconhecido' }} • Artigo
          </div>
        </div>

        <!-- Favorito -->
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
      <div class="text-body2 text-grey q-mt-sm">
        {{ content.description }}
      </div>

      <!-- Tags -->
      <div v-if="parsedTags.length" class="q-mt-sm">
        <q-badge v-for="t in parsedTags" :key="t" color="primary" class="q-mr-xs q-mb-xs">
          {{ t }}
        </q-badge>
      </div>

      <!--Avaliação -->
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

        <transition name="fade-slide" mode="out-in">
          <div
            v-if="!showEvaluation && !showReviews"
            class="row justify-start q-gutter-sm q-mt-xs"
            key="actions"
          >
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
        </transition>
      </div>

      <!-- Avaliação -->
      <q-slide-transition>
        <div v-show="showEvaluation" class="q-mt-sm q-pa-sm bg-grey-1" style="border-radius: 8px">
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
          <div class="row justify-end q-gutter-sm">
            <q-btn flat color="grey" label="Cancelar" no-caps dense @click="cancelEvaluation" />
            <q-btn color="primary" label="Enviar" no-caps unelevated dense @click="submitRating" />
          </div>
        </div>
      </q-slide-transition>

      <!-- Avaliações -->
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
    </q-card-section>
  </q-card>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import EducationService from 'src/services/EducationService'
import { useQuasar } from 'quasar'

const $q = useQuasar()
const props = defineProps({
  content: { type: Object, required: true },
})
const emit = defineEmits(['favorite'])
const userEmail = localStorage.getItem('email') || 'teste@teste.com'

// Favorito
const isFavoriteLocal = ref(!!props.content?.isFavorite)
watch(
  () => props.content,
  (val) => (isFavoriteLocal.value = !!val?.isFavorite),
  { immediate: true },
)
const onFavoriteClick = () => {
  isFavoriteLocal.value = !isFavoriteLocal.value
  emit('favorite', props.content.id)
}

// Tags
const parsedTags = computed(() =>
  (props.content?.tags || '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean),
)

// Abrir anexo com confirmação
const confirmOpenAttachment = () => {
  $q.dialog({
    title: 'Abrir anexo',
    message: 'Deseja abrir o arquivo ou link deste artigo?',
    cancel: true,
    persistent: true,
  }).onOk(() => openAttachment())
}

const openAttachment = () => {
  const file = props.content.filePath || props.content.url || props.content.imageFile
  if (!file) {
    $q.notify({ type: 'warning', message: 'Nenhum anexo disponível.' })
    return
  }

  const baseUrl =
    window.location.hostname === 'localhost'
      ? 'https://localhost:7238'
      : 'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net'

  const finalUrl = file.startsWith('http') ? file : `${baseUrl}${file}`
  window.open(finalUrl, '_blank', 'noopener,noreferrer')
}

// Avaliação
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
const cancelEvaluation = () => {
  showEvaluation.value = false
  comment.value = ''
  rating.value = 0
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
    cancelEvaluation()
    await loadReviews()
  } catch {
    $q.notify({ type: 'negative', message: 'Erro ao enviar avaliação.' })
  }
}
</script>

<style scoped>
.article-card {
  min-height: 180px;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}
.article-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15);
}
</style>
