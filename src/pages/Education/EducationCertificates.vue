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
      <h5 class="text-bold">Meus Certificados</h5>

      <!--
�
�
 Busca -->
      <q-input
        v-model="search"
        outlined
        dense
        debounce="400"
        placeholder="Buscar certificado..."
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
 Lista -->
    <div v-if="filteredCertificates.length > 0">
      <q-card
        v-for="c in filteredCertificates"
        :key="c.fileName"
        class="q-mb-md bg-grey-2"
        style="border-radius: 10px; overflow: hidden"
      >
        <q-card-section class="row items-center justify-between">
          <!--
�
�
 Informações -->
          <div>
            <div class="row items-center q-gutter-xs">
              <q-icon name="school" color="primary" size="20px" />
              <div class="text-subtitle1 text-primary text-bold">
                Certificado — {{ c.title || c.courseName || 'Curso sem título' }}
              </div>
            </div>

            <div class="text-caption text-grey">
              {{ c.author ? `por ${c.author}` : '' }}
            </div>
            <div class="text-caption text-grey q-mt-xs">
              Emitido em: {{ formatDate(c.createdAt) }}
            </div>
          </div>

          <!--
�
�
 Ações -->
          <div class="row q-gutter-sm">
            <q-btn
              :style="{ backgroundColor: 'var(--system-color)' }"
              label="Abrir"
              no-caps
              unelevated
              dense
              class="rounded-btn"
              @click="openCertificate(c.url)"
            />
            <q-btn
              :style="{ backgroundColor: 'var(--system-color)' }"
              label="Baixar"
              no-caps
              unelevated
              dense
              class="rounded-btn"
              @click="downloadCertificate(c.url, c.fileName)"
            />
          </div>
        </q-card-section>
      </q-card>
    </div>

    <!--
⚠
 Nenhum certificado -->
    <div v-else class="text-center text-grey q-mt-xl">Nenhum certificado encontrado.</div>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import EducationService from 'src/services/EducationService'

const router = useRouter()
const $q = useQuasar()

const certificates = ref([])
const search = ref('')
const userEmail = localStorage.getItem('email') || 'teste@teste.com'
const courses = ref([])

//  Carregar certificados e cursos para vincular títulos
const loadCertificates = async () => {
  try {
    const [certRes, courseRes] = await Promise.all([
      EducationService.GetCertificatesByUser(userEmail),
      EducationService.GetCourses(null, userEmail),
    ])

    const certs = certRes.data || []
    const courseList = courseRes.data || []
    courses.value = courseList

    // Mapeia certificados com título e autor
    certificates.value = certs.map((cert) => {
      const match = matchCourse(cert, courseList)
      return {
        ...cert,
        title: match?.title || 'Curso sem título',
        author: match?.author || '',
        courseName: match?.courseName || '',
        createdAt: cert.createdAt,
      }
    })
  } catch (err) {
    console.error('❌ Erro ao carregar certificados:', err)
    $q.notify({ type: 'negative', message: 'Erro ao carregar certificados.' })
  }
}

//  Localiza curso pelo nome do arquivo
const matchCourse = (cert, courseList) => {
  const idMatch = cert.fileName?.match(/_(\d+)_certificado/i)
  if (idMatch) {
    const id = parseInt(idMatch[1])
    return courseList.find((c) => c.id === id)
  }
  return null
}

//  Filtro de busca
const filteredCertificates = computed(() => {
  const q = search.value.toLowerCase()
  return certificates.value.filter(
    (c) =>
      (c.title || '').toLowerCase().includes(q) ||
      (c.courseName || '').toLowerCase().includes(q) ||
      (c.author || '').toLowerCase().includes(q),
  )
})

//  Formata data
const formatDate = (date) => {
  if (!date) return 'Data indisponível'
  return new Date(date).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
}

//  Base URL
const getBaseUrl = () =>
  window.location.hostname === 'localhost'
    ? 'https://localhost:7238'
    : 'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net'

//  Ações
const openCertificate = (url) => {
  if (!url) return $q.notify({ type: 'warning', message: 'Certificado não encontrado.' })
  const fullUrl = `${getBaseUrl()}${url}?v=${Date.now()}`
  window.open(fullUrl, '_blank')
}

const downloadCertificate = (url, fileName) => {
  if (!url) return
  const fullUrl = `${getBaseUrl()}${url}?v=${Date.now()}`
  const link = document.createElement('a')
  link.href = fullUrl
  link.download = fileName || 'certificado.pdf'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  $q.notify({ type: 'positive', message: 'Download iniciado!' })
}

onMounted(() => loadCertificates())
</script>

<style scoped>
.header-container {
  flex-wrap: wrap;
  gap: 8px;
}

.search-input {
  width: 300px;
  max-width: 100%;
}

.rounded-btn {
  border-radius: 20px !important;
  padding: 4px 16px !important;
  font-weight: 600;
}
</style>
