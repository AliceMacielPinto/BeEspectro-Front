<template>
  <q-page padding class="bg-grey-2">
    <div class="row items-center q-mb-md">
      <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
      <div class="text-h6 q-ml-sm">Criar História de Emoções</div>
    </div>

    <q-input filled v-model="story.title" label="Título da História" class="q-mb-md" />
    <q-input filled v-model="story.description" label="Descrição" class="q-mb-md" />

    <div class="q-mb-md">
      <div class="text-subtitle1 q-mb-sm">Cenas</div>
      <div
        v-for="(scene, sIndex) in story.emotionScenes"
        :key="sIndex"
        class="q-mb-md q-pa-sm bg-white rounded-borders"
      >
        <q-input filled v-model="scene.sceneText" label="Texto da Cena" class="q-mb-sm" />
        <q-input filled v-model="scene.sceneImage" label="Imagem" class="q-mb-md" />

        <div class="text-subtitle2">Opções</div>
        <div v-for="(choice, cIndex) in scene.emotionChoices" :key="cIndex" class="q-pa-sm">
          <q-input filled v-model="choice.choiceText" label="Texto da Opção" class="q-mb-xs" />
          <q-input filled v-model="choice.choiceImage" label="Imagem" class="q-mb-xs" />
          <q-select
            filled
            v-model="choice.resultType"
            :options="['positivo', 'neutro', 'negativo']"
            label="Resultado"
            class="q-mb-xs"
          />
          <q-select
            filled
            v-model="choice.nextSceneIndex"
            :options="sceneOptions(sIndex)"
            label="Próxima Cena"
            emit-value
            map-options
            class="q-mb-xs"
          />
          <q-btn
            flat
            color="negative"
            icon="delete"
            size="sm"
            @click="scene.emotionChoices.splice(cIndex, 1)"
          />
        </div>

        <q-btn
          flat
          icon="add"
          :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
          label="Adicionar Opção"
          @click="addChoice(scene)"
        />
        <q-separator spaced />
      </div>

      <q-btn
        flat
        icon="add_circle"
        :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
        label="Adicionar Cena"
        @click="addScene"
      />
    </div>

    <q-btn color="positive" label="Salvar História" @click="salvarHistoria" />
  </q-page>
</template>

<script setup>
import { ref } from 'vue'
import { useQuasar } from 'quasar'
import EmotionServices from 'src/services/EmotionServices'

const $q = useQuasar()

const story = ref({
  title: '',
  description: '',
  userCreation: 'usuario@teste.com',
  emotionScenes: [],
})

const addScene = () => {
  story.value.emotionScenes.push({
    sceneText: '',
    sceneImage: '',
    emotionChoices: [],
  })
}

const addChoice = (scene) => {
  scene.emotionChoices.push({
    choiceText: '',
    choiceImage: '',
    resultType: 'neutro',
    nextSceneIndex: null, // agora usamos índice, não id direto
  })
}

// Opções de "próxima cena" baseadas no índice
const sceneOptions = (currentIndex) => {
  return story.value.emotionScenes
    .map((s, index) => ({
      label: `Cena ${index + 1}`,
      value: index,
    }))
    .filter((opt) => opt.value !== currentIndex) // evita selecionar a própria cena
}

const salvarHistoria = async () => {
  try {
    const response = await EmotionServices.CreateStory(story.value)
    console.log('RESPOSTA DO BACK:', response)

    // Detecta formato real da resposta
    const storyData = response?.data?.emotionScenes
      ? response.data
      : response?.emotionScenes
        ? response
        : null

    if (!storyData || !storyData.emotionScenes) {
      console.warn('⚠️ O backend não retornou emotionScenes. Resposta:', response)
      $q.notify({ type: 'warning', message: 'História salva, mas sem cenas retornadas.' })
      return
    }

    const sceneMap = storyData.emotionScenes.map((scene, index) => ({
      index,
      id: scene.id,
    }))

    storyData.emotionScenes.forEach((scene) => {
      scene.emotionChoices.forEach((choice) => {
        if (choice.nextSceneIndex !== null && choice.nextSceneIndex !== undefined) {
          const nextScene = sceneMap.find((s) => s.index === choice.nextSceneIndex)
          choice.nextSceneId = nextScene?.id || null
        }
        delete choice.nextSceneIndex
      })
    })

    console.log('HISTÓRIA ATUALIZADA:', storyData)

    $q.notify({ type: 'positive', message: 'História salva com sucesso!' })
    window.location.href = '/emotion-stories'
  } catch (error) {
    console.error('❌ Erro ao salvar história:', error)
    $q.notify({ type: 'negative', message: 'Erro ao salvar história.' })
  }
}
</script>
