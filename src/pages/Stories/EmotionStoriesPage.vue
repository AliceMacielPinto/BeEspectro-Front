<template>
  <q-page padding class="bg-grey-2">
    <div class="row items-center justify-between q-mb-md">
      <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
      <div class="text-h6">Histórias de Emoções</div>
      <q-btn
        :style="{ backgroundColor: 'var(--system-color)' }"
        label="Nova História"
        @click="novaHistoria"
      />
    </div>

    <q-card v-for="story in stories" :key="story.id" class="q-mb-md">
      <q-card-section>
        <div class="text-h6">{{ story.title }}</div>
        <div class="text-subtitle2 text-grey">{{ story.description }}</div>
      </q-card-section>

      <q-card-actions align="right">
        <q-btn flat icon="play_arrow" color="positive" @click="abrirHistoria(story.id)" />
        <q-btn
          flat
          icon="edit"
          :style="{ backgroundColor: 'var(--system-color)' }"
          @click="editarHistoria(story.id)"
        />
        <q-btn flat icon="delete" color="negative" @click="excluirHistoria(story.id)" />
      </q-card-actions>
    </q-card>

    <q-inner-loading :showing="loading" />
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import EmotionServices from 'src/services/EmotionServices'
import { useQuasar } from 'quasar'

const $q = useQuasar()
const stories = ref([])
const loading = ref(false)

const carregarHistorias = async () => {
  loading.value = true
  try {
    const response = await EmotionServices.GetStories()
    stories.value = response.data
    console.log('HISTORIAS: ', stories.value)
  } catch (error) {
    console.error('Erro ao criar histórias:', error)
    $q.notify({ type: 'negative', message: 'Erro ao carregar histórias.' })
  } finally {
    loading.value = false
  }
}

const novaHistoria = () => {
  $q.dialog({
    title: 'Nova História',
    prompt: { model: '', label: 'Título da História' },
    cancel: true,
  }).onOk((title) => {
    // Vai para tela de criação passando o título inicial
    window.location.href = `/emotion-story-create?title=${encodeURIComponent(title)}`
  })
}

const abrirHistoria = (id) => {
  window.location.href = `/emotion-story-play/${id}`
}

const editarHistoria = (id) => {
  window.location.href = `/emotion-story-create/${id}`
}

const excluirHistoria = async (id) => {
  try {
    await EmotionServices.DeleteStory(id)
    $q.notify({ type: 'positive', message: 'História excluída!' })
    carregarHistorias()
  } catch (error) {
    console.error('Erro ao excluir histórias:', error)
    $q.notify({ type: 'negative', message: 'Erro ao excluir história.' })
  }
}

onMounted(() => carregarHistorias())
</script>
