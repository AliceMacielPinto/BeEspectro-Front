<template>
  <q-page class="q-pa-md bg-grey-2">
    <!-- Cabeçalho -->
    <div class="row items-center justify-between q-mb-md">
      <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
      <div class="text-h6 text-primary">NOTÍCIAS</div>
      <q-btn
        label="Nova Notícia"
        color="primary"
        rounded
        unelevated
        class="text-bold"
        @click="novaNoticia"
      />
    </div>

    <!-- Campo de busca -->
    <div class="q-mb-md">
      <q-input
        outlined
        dense
        debounce="300"
        v-model="termoBusca"
        placeholder="Buscar por título..."
        clearable
        prepend-inner-icon="search"
      />
    </div>

    <!-- Filtro de abas -->
    <div class="row q-mb-md q-gutter-sm">
      <q-btn :flat="currentTab !== 'all'" color="primary" label="Todas" @click="carregarTodas" />
      <q-btn :flat="currentTab !== 'mine'" color="primary" label="Minhas" @click="carregarMinhas" />
      <q-btn
        v-if="userType === 5"
        :flat="currentTab !== 'pending'"
        color="primary"
        label="Pendentes"
        @click="carregarPendentes"
      />
    </div>

    <!-- Spinner -->
    <div v-if="loading" class="flex flex-center q-my-lg">
      <q-spinner-dots color="primary" size="40px" />
    </div>

    <!-- Lista de notícias -->
    <div v-else>
      <div v-if="noticiasFiltradas.length === 0" class="text-grey text-center q-my-lg">
        Nenhuma notícia encontrada.
      </div>

      <div v-else>
        <q-card
          v-for="noticia in noticiasFiltradas"
          :key="noticia.id"
          flat
          bordered
          class="q-mb-md bg-white"
          style="border-radius: 12px; box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1)"
        >
          <q-item>
            <!-- Imagem -->
            <q-item-section avatar top>
              <q-img
                :src="noticia.imagemUrl || 'https://via.placeholder.com/120x120?text=Sem+Imagem'"
                style="width: 120px; height: 120px; border-radius: 8px"
                fit="cover"
              />
            </q-item-section>

            <!-- Texto -->
            <q-item-section>
              <q-item-label class="text-h6 text-primary text-bold">
                {{ noticia.titulo }}
              </q-item-label>

              <q-item-label class="text-body1 text-dark q-mt-xs">
                {{ noticia.descricao }}
              </q-item-label>

              <div class="q-mt-md text-caption text-grey">
                {{ formatarData(noticia.data) }} - {{ noticia.autor }}
              </div>
            </q-item-section>

            <!-- Ações -->
            <q-item-section side top>
              <div class="row q-gutter-xs">
                <q-btn
                  round
                  dense
                  icon="edit"
                  color="primary"
                  flat
                  @click.stop="editarNoticia(noticia.id)"
                />
                <q-btn
                  round
                  dense
                  icon="delete"
                  color="grey-8"
                  flat
                  @mouseenter="hoverDelete = noticia.id"
                  @mouseleave="hoverDelete = null"
                  :style="{ color: hoverDelete === noticia.id ? 'red' : '' }"
                  @click.stop="confirmarExclusao(noticia.id)"
                />
              </div>
            </q-item-section>
          </q-item>
        </q-card>
      </div>
    </div>

    <!-- Diálogo de confirmação -->
    <q-dialog v-model="showDialog">
      <q-card>
        <q-card-section>
          <div class="text-h6">Confirmar exclusão</div>
          <div>Deseja realmente excluir esta notícia?</div>
        </q-card-section>
        <q-card-actions align="right">
          <q-btn flat label="Cancelar" color="primary" v-close-popup />
          <q-btn flat label="Excluir" color="negative" @click="excluirNoticia" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import BeEspectroService from 'src/services/BeEspectroService'

const router = useRouter()
const $q = useQuasar()

const noticias = ref([])
const loading = ref(false)
const showDialog = ref(false)
const noticiaIdParaExcluir = ref(null)
const hoverDelete = ref(null)

const currentTab = ref('all')
const userEmail = localStorage.getItem('email') || ''
const userType = parseInt(localStorage.getItem('typeOfUser')) || 0
const termoBusca = ref('')

onMounted(async () => {
  await carregarTodas()
})

// --- Carregamento de listas ---
const carregarTodas = async () => {
  currentTab.value = 'all'
  loading.value = true
  try {
    const res = await BeEspectroService.GetApprovedNoticies()
    noticias.value = res.data || []
  } catch (err) {
    $q.notify({ type: 'negative', message: 'Erro ao carregar notícias', position: 'top' })
    console.error(err)
  } finally {
    loading.value = false
  }
}

const carregarMinhas = async () => {
  if (!userEmail) return
  currentTab.value = 'mine'
  loading.value = true
  try {
    const res = await BeEspectroService.GetAllNoticiesByUser(userEmail)
    noticias.value = res.data || []
  } catch (err) {
    $q.notify({ type: 'negative', message: 'Erro ao carregar suas notícias', position: 'top' })
    console.error(err)
  } finally {
    loading.value = false
  }
}

const carregarPendentes = async () => {
  if (userType !== 5) return
  currentTab.value = 'pending'
  loading.value = true
  try {
    const res = await BeEspectroService.GetPendentNotices()
    noticias.value = res.data || []
  } catch (err) {
    $q.notify({ type: 'negative', message: 'Erro ao carregar notícias pendentes', position: 'top' })
    console.error(err)
  } finally {
    loading.value = false
  }
}

// --- Filtro de busca ---
const noticiasFiltradas = computed(() => {
  if (!termoBusca.value) return noticias.value
  return noticias.value.filter((n) =>
    n.titulo.toLowerCase().includes(termoBusca.value.toLowerCase()),
  )
})

// --- Ações ---
const novaNoticia = () => router.push('/noticias/nova')
const editarNoticia = (id) => router.push(`/noticias/editar/${id}`)

const confirmarExclusao = (id) => {
  noticiaIdParaExcluir.value = id
  showDialog.value = true
}

const excluirNoticia = async () => {
  try {
    await BeEspectroService.DeleteNotice(noticiaIdParaExcluir.value)
    noticias.value = noticias.value.filter((n) => n.id !== noticiaIdParaExcluir.value)
    $q.notify({ type: 'positive', message: 'Notícia excluída com sucesso!', position: 'top' })
  } catch (err) {
    $q.notify({ type: 'negative', message: 'Erro ao excluir notícia', position: 'top' })
    console.error(err)
  }
}

// --- Utilitários ---
const formatarData = (data) => new Date(data).toLocaleDateString('pt-BR')
</script>
