<template>
  <q-page padding>
    <!--
�
�
 Botão Voltar -->
    <q-btn
      flat
      dense
      color="black"
      icon="arrow_back"
      label="Voltar"
      no-caps
      @click="router.push('/education/menu')"
    />

    <!--
�
�
 Cabeçalho -->
    <div class="row items-center justify-between q-mb-md header-container">
      <h5 class="text-bold">{{ pageTitle }}</h5>

      <q-input
        v-model="search"
        outlined
        dense
        debounce="400"
        placeholder="Buscar conteúdos..."
        class="search-input"
      >
        <template v-slot:append>
          <q-icon name="search" />
        </template>
      </q-input>
    </div>

    <!--
�
�
 Filtros -->
    <div v-if="!isCertificatesView && !isExclusiveType" class="row q-gutter-sm q-mb-md">
      <q-btn-toggle
        v-model="typeFilter"
        toggle-color="primary"
        rounded
        unelevated
        :options="[
          { label: 'Todos', value: 'all' },
          { label: 'Artigos', value: 'Artigo' },
          { label: 'Cursos', value: 'Curso' },
          { label: 'Vídeos', value: 'Vídeo' },
          { label: 'Eventos', value: 'Evento' },
        ]"
      />
    </div>

    <!--
�
�
 Lista de conteúdos -->
    <div v-if="!isCertificatesView">
      <div v-for="c in filteredContents" :key="c.id">
        <!--
�
�
 Usa EducationEventCard para eventos -->
        <EducationEventCard v-if="c.contentType === 'Evento'" :event="c" />
        <!--
�
�
 Usa EducationCard para os demais -->
        <EducationCard v-else :content="c" @favorite="toggleFavorite" />
      </div>
    </div>

    <!--
�
�
 Lista de certificados -->
    <div v-else>
      <q-card
        v-for="cert in certificates"
        :key="cert.fileName"
        class="q-mb-md bg-grey-2"
        style="border-radius: 8px"
      >
        <q-card-section class="row items-center justify-between">
          <div>
            <div class="text-subtitle1 text-primary">{{ cert.courseTitle || 'Certificado' }}</div>
            <div class="text-caption text-grey">Emitido em: {{ formatDate(cert.createdAt) }}</div>
          </div>
          <q-btn
            :style="{ backgroundColor: 'var(--system-color)' }"
            label="Abrir"
            no-caps
            rounded
            unelevated
            :href="cert.url"
            target="_blank"
          />
        </q-card-section>
      </q-card>
    </div>

    <!--
⚠
 Nenhum conteúdo -->
    <div
      v-if="!isCertificatesView && filteredContents.length === 0"
      class="text-center text-grey q-mt-xl"
    >
      Nenhum conteúdo encontrado.
    </div>

    <!--
⚠
 Nenhum certificado -->
    <div
      v-if="isCertificatesView && certificates.length === 0"
      class="text-center text-grey q-mt-xl"
    >
      Nenhum certificado encontrado.
    </div>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useQuasar } from 'quasar'
import { useRouter, useRoute } from 'vue-router'
import EducationService from 'src/services/EducationService'
import EducationCard from 'src/components/EducationCard.vue'
import EducationEventCard from 'src/components/EducationEventCard.vue' // novo

const $q = useQuasar()
const router = useRouter()
const route = useRoute()

const contents = ref([])
const certificates = ref([])
const search = ref('')
const typeFilter = ref('all')
const userEmail = localStorage.getItem('email') || 'teste@teste.com'

const isCertificatesView = ref(false)
const isExclusiveType = ref(false)

//  Título dinâmico
const pageTitle = computed(() => {
  if (isCertificatesView.value) return 'Certificados'
  if (isExclusiveType.value && typeFilter.value === 'Curso') return 'Cursos'
  if (isExclusiveType.value && typeFilter.value === 'Evento') return 'Eventos'
  return 'Educação'
})

//  Carregar dados
const loadData = async () => {
  try {
    let response

    if (isCertificatesView.value) {
      response = await EducationService.GetCertificatesByUser(userEmail)
      certificates.value = response.data
    } else if (typeFilter.value === 'Curso') {
      response = await EducationService.GetCourses(null, userEmail)
      contents.value = response.data
    } else if (typeFilter.value === 'Evento') {
      response = await EducationService.GetUpcomingEducations()
      contents.value = response.data
    } else {
      response = await EducationService.GetApprovedEducations(userEmail)
      contents.value = response.data
    }

    console.log('📊 Conteúdos carregados:', contents.value.length)
  } catch (err) {
    console.error(err)
    $q.notify({
      type: 'negative',
      message: 'Erro ao carregar dados: ' + (err.response?.data || err.message),
    })
  }
}

//  Filtro
const filteredContents = computed(() => {
  let list = contents.value

  if (typeFilter.value !== 'all') {
    list = list.filter((c) => c.contentType === typeFilter.value)
  }

  if (search.value) {
    const query = search.value.toLowerCase()
    list = list.filter(
      (c) =>
        (c.title || '').toLowerCase().includes(query) ||
        (c.description || '').toLowerCase().includes(query) ||
        (c.author || '').toLowerCase().includes(query) ||
        (c.tags || '').toLowerCase().includes(query),
    )
  }

  return list
})

//  Favoritar
const toggleFavorite = async (contentId) => {
  try {
    await EducationService.ToggleEducationFavorite(contentId, userEmail)
    $q.notify({ type: 'positive', message: 'Favorito atualizado!' })
  } catch (err) {
    console.error(err)
    $q.notify({ type: 'negative', message: 'Erro ao atualizar favorito' })
  }
}

//  Formatar data de certificado
const formatDate = (date) => {
  if (!date) return ''
  return new Date(date).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

//  Inicialização
onMounted(() => {
  const typeParam = route.query.type
  if (typeParam === 'Certificado') {
    isCertificatesView.value = true
    isExclusiveType.value = true
  } else if (typeParam === 'Curso' || typeParam === 'Evento') {
    typeFilter.value = typeParam
    isExclusiveType.value = true
  } else {
    isCertificatesView.value = false
    isExclusiveType.value = false
    typeFilter.value = 'all'
  }
  loadData()
})

//  Atualizar ao trocar rota
watch(
  () => route.query.type,
  (newType) => {
    if (newType === 'Certificado') {
      isCertificatesView.value = true
      isExclusiveType.value = true
    } else if (newType === 'Curso' || newType === 'Evento') {
      typeFilter.value = newType
      isExclusiveType.value = true
    } else {
      isCertificatesView.value = false
      isExclusiveType.value = false
      typeFilter.value = 'all'
    }
    loadData()
  },
)
</script>

<style scoped>
.search-input {
  width: 300px;
  max-width: 100%;
}
</style>
