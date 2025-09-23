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
      @click="$router.push('/home')"
    />
    <!-- Título + botão info + botão adicionar -->
    <div class="row items-center justify-between q-mb-md">
      <div class="row items-center">
        <h5 class="text-primary text-bold q-mr-sm">GUIA DE ACOLHIMENTO</h5>
        <!-- Ícone de informação -->
        <q-btn flat dense round color="primary" icon="info" @click="showInfo = true">
          <q-tooltip anchor="bottom middle" self="top middle"> Clique para saber mais </q-tooltip>
        </q-btn>
      </div>
      <q-btn
        color="primary"
        label="Adicionar"
        no-caps
        unelevated
        class="q-px-md q-py-xs"
        style="border-radius: 8px"
        @click="$router.push('/welcome/form')"
      />
    </div>
    <!-- Barra de progresso -->
    <div v-if="welcomes.length > 0" class="q-mb-lg">
      <div class="row items-center justify-between q-mb-sm">
        <span class="text-body2 text-grey-8"> Progresso: {{ progressPercent }}% </span>
      </div>
      <q-linear-progress :value="progressValue" color="primary" rounded size="20px" />

      <!--
�
�
 Mensagem final -->
      <div v-if="progressPercent === 100" class="text-center q-mt-md">
        <q-icon name="emoji_events" color="amber" size="48px" />
        <div class="text-primary text-bold q-mt-sm">
          � � Parabéns, você concluiu todas as etapas do guia de acolhimento!
        </div>
      </div>
    </div>

    <!-- Campo de busca -->
    <q-input
      v-model="search"
      outlined
      dense
      debounce="300"
      placeholder="Buscar acolhimento..."
      class="q-mb-md"
    >
      <template v-slot:append>
        <q-icon name="search" />
      </template>
    </q-input>

    <!-- Lista de acolhimentos -->
    <div v-if="filteredWelcomes.length > 0">
      <q-card
        v-for="w in filteredWelcomes"
        :key="w.id"
        class="bg-grey-3"
        style="border-radius: 8px; position: relative; overflow: visible; margin-bottom: 25px"
      >
        <!-- VISUALIZAR -->
        <q-btn
          v-if="w.file || w.url"
          dense
          flat
          color="blue"
          class="q-px-sm"
          style="
            position: absolute;
            top: -12px;
            left: 12px;
            border: 1px solid #2196f3;
            border-radius: 6px;
            z-index: 10;
          "
          @click="markAndOpen(w.id, true, () => handleVisualizar(w))"
        >
          <span class="text-primary text-bold">VISUALIZAR</span>
          <q-icon name="search" color="primary" size="16px" class="q-ml-xs" />
        </q-btn>

        <!-- Conteúdo -->
        <q-card-section class="q-pt-lg row items-center justify-between">
          <div>
            <div class="text-subtitle1 text-bold text-primary">{{ w.title }}</div>
            <div class="text-body2 text-grey-8 q-mt-sm">{{ w.description }}</div>
            <div v-if="w.tags" class="text-body2 text-grey-7 q-mt-sm">
              <strong>Tags:</strong> {{ w.tags }}
            </div>
          </div>

          <!-- Botão para marcar/desmarcar -->
          <q-btn
            dense
            flat
            round
            :color="w.isRead ? 'green' : 'grey'"
            :icon="w.isRead ? 'check_circle' : 'radio_button_unchecked'"
            @click="toggleRead(w)"
          />
        </q-card-section>

        <!-- Ações -->
        <q-card-actions align="right">
          <q-btn
            dense
            flat
            color="primary"
            icon="edit"
            label="Editar"
            @click="$router.push(`/welcome/form/${w.id}`)"
          />
          <q-btn
            dense
            flat
            color="grey-7"
            icon="delete"
            label="Excluir"
            @click="confirmDelete(w.id)"
          />
        </q-card-actions>
      </q-card>
    </div>

    <!-- Nenhum acolhimento -->
    <div v-else class="text-center text-grey q-mt-xl">Nenhum acolhimento encontrado.</div>

    <!-- Dialog de informação -->
    <q-dialog v-model="showInfo">
      <q-card style="max-width: 500px">
        <q-card-section class="row items-center q-pb-none">
          <q-icon name="info" color="primary" size="28px" />
          <div class="text-h6 text-primary q-ml-sm">Sobre o Guia de Acolhimento</div>
        </q-card-section>

        <q-card-section>
          Este guia reúne dicas, materiais e recursos para apoiar no cuidado e na convivência no dia
          a dia. Você pode marcar os itens como lidos e acompanhar seu progresso na barra acima.
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Fechar" color="primary" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import WelcomeService from 'src/services/WelcomeServices'

const $q = useQuasar()
const welcomes = ref([])
const search = ref('')
const userEmail = localStorage.getItem('email') || 'joaquina@teste.com'
const showInfo = ref(false) // controla o dialog de informação

// carregar acolhimentos
const loadWelcomes = async () => {
  try {
    const response = await WelcomeService.GetWelcomesByUser(userEmail)
    welcomes.value = response.data
  } catch (error) {
    console.error(error)
    $q.notify({ type: 'negative', message: 'Erro ao carregar acolhimentos' })
  }
}

// filtro de busca
const filteredWelcomes = computed(() => {
  if (!search.value) return welcomes.value
  const query = search.value.toLowerCase()
  return welcomes.value.filter(
    (w) =>
      w.title?.toLowerCase().includes(query) ||
      w.description?.toLowerCase().includes(query) ||
      w.tags?.toLowerCase().includes(query),
  )
})

// progresso total
const progressValue = computed(() => {
  if (welcomes.value.length === 0) return 0
  const lidos = welcomes.value.filter((w) => w.isRead).length
  return lidos / welcomes.value.length
})
const progressPercent = computed(() => Math.round(progressValue.value * 100))

// confirmação antes de excluir
const confirmDelete = (id) => {
  $q.dialog({
    title: 'Confirmação',
    message: 'Tem certeza que deseja excluir este acolhimento?',
    cancel: true,
    persistent: true,
  }).onOk(() => {
    deleteWelcome(id)
  })
}

// excluir acolhimento
const deleteWelcome = async (id) => {
  try {
    await WelcomeService.DeleteWelcome(id)
    $q.notify({ type: 'positive', message: 'Acolhimento removido' })
    loadWelcomes()
  } catch (error) {
    console.error(error)
    $q.notify({ type: 'negative', message: 'Erro ao remover acolhimento' })
  }
}

// marcar/desmarcar manualmente
const toggleRead = async (w) => {
  try {
    await WelcomeService.MarkWelcomeAsRead(w.id, userEmail, !w.isRead)
    w.isRead = !w.isRead
    $q.notify({
      type: 'positive',
      message: w.isRead ? 'Marcado como lido' : 'Marcado como não lido',
    })
  } catch (error) {
    console.error(error)
    $q.notify({ type: 'negative', message: 'Erro ao atualizar leitura' })
  }
}

// marcar como lido e executar ação
const markAndOpen = async (id, isRead, action) => {
  try {
    await WelcomeService.MarkWelcomeAsRead(id, userEmail, isRead)
    if (typeof action === 'function') action()
    loadWelcomes()
    $q.notify({
      type: 'positive',
      message: isRead ? 'Seção marcada como lida' : 'Seção marcada como não lida',
    })
  } catch (error) {
    console.error(error)
    $q.notify({ type: 'negative', message: 'Erro ao atualizar leitura' })
  }
}

// abrir arquivo ou url
const handleVisualizar = (w) => {
  if (w.file) {
    openFile(w.file)
  } else if (w.url) {
    openUrl(w.url)
  }
}
const openFile = (file) => {
  if (!file) return
  const cleanFile = file.replace(/^uploads[\\/]/, '')
  const baseUrl =
    window.location.hostname === 'localhost'
      ? 'https://localhost:7238'
      : 'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net'
  window.open(`${baseUrl}/uploads/${cleanFile}`, '_blank')
}
const openUrl = (url) => {
  if (!url) return
  window.open(url, '_blank')
}

onMounted(() => {
  loadWelcomes()
})
</script>
