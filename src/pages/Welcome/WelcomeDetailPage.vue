<template>
  <q-page padding>
    <!-- Botão Voltar -->
    <q-btn
      flat
      dense
      color="black"
      icon="arrow_back"
      label="Voltar"
      no-caps
      class="q-mb-md"
      @click="$router.push('/welcome')"
    />

    <!-- Detalhes -->
    <div v-if="welcome">
      <div class="row items-center justify-between q-mb-md">
        <h5 class="text-bold">{{ welcome.title }}</h5>

        <!--
✅
 Indicador de progresso -->
        <q-icon
          :name="welcome.isRead ? 'check_circle' : 'radio_button_unchecked'"
          :color="welcome.isRead ? 'green' : 'grey'"
          size="32px"
        />
      </div>

      <p class="text-body1">{{ welcome.description }}</p>

      <!-- Link -->
      <q-btn
        v-if="welcome.contentType === 'Link' && welcome.url"
        :style="{ backgroundColor: 'var(--system-color)' }"
        label="Abrir Link"
        @click="markAndOpen(welcome.id, () => window.open(welcome.url, '_blank'))"
      />

      <!-- Vídeo -->
      <div v-if="welcome.contentType === 'Video' && welcome.url" class="q-mt-md">
        <q-btn
          color="secondary"
          label="Assistir Vídeo"
          @click="markAndOpen(welcome.id, () => window.open(welcome.url, '_blank'))"
        />
        <p v-if="welcome.transcript" class="text-grey-8 q-mt-sm">
          Transcrição: {{ welcome.transcript }}
        </p>
      </div>

      <!-- Imagem -->
      <div v-if="welcome.contentType === 'Image' && welcome.file" class="q-mt-md">
        <q-btn
          color="secondary"
          label="Visualizar Imagem"
          @click="markAndOpen(welcome.id, () => openFile(welcome.file))"
        />
      </div>

      <!-- Arquivo -->
      <q-btn
        v-if="welcome.contentType === 'File' && welcome.file"
        color="secondary"
        label="Baixar Arquivo"
        class="q-mt-md"
        @click="markAndOpen(welcome.id, () => openFile(welcome.file))"
      />
    </div>

    <!-- Caso não encontre -->
    <div v-else class="text-center text-grey q-mt-xl">Acolhimento não encontrado.</div>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useQuasar } from 'quasar'
import WelcomeService from 'src/services/WelcomeServices'

const $q = useQuasar()
const route = useRoute()
const welcome = ref(null)
const userEmail = localStorage.getItem('email') || 'joaquina@teste.com'

// carregar detalhe
onMounted(async () => {
  try {
    const response = await WelcomeService.GetWelcome(route.params.id)
    welcome.value = response.data
  } catch (error) {
    console.error(error)
    $q.notify({ type: 'negative', message: 'Erro ao carregar acolhimento' })
  }
})

// marcar como lido e executar ação
const markAndOpen = async (id, action) => {
  try {
    await WelcomeService.MarkWelcomeAsRead(id, userEmail)
    if (typeof action === 'function') action()

    //  Atualiza status de lido
    welcome.value.isRead = true

    $q.notify({ type: 'positive', message: 'Seção marcada como lida' })
  } catch (error) {
    console.error(error)
    $q.notify({ type: 'negative', message: 'Erro ao marcar como lida' })
  }
}

// abrir arquivo
const openFile = (file) => {
  if (!file) return
  const cleanFile = file.replace(/^uploads[\\/]/, '')
  const baseUrl =
    window.location.hostname === 'localhost'
      ? 'https://localhost:7238'
      : 'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net'

  window.open(`${baseUrl}/uploads/${cleanFile}`, '_blank')
}
</script>
