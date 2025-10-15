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
      class="q-mb-md"
      @click="router.push('/education/menu')"
    />

    <!--
�
�
 Cabeçalho -->
    <div class="row items-center justify-between q-mb-md">
      <h5 class="text-primary text-bold">Biblioteca</h5>

      <q-input
        v-model="search"
        outlined
        dense
        debounce="400"
        placeholder="Buscar artigos..."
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
 Lista de artigos -->
    <div v-if="filteredArticles.length > 0">
      <EducationArticleCard
        v-for="a in filteredArticles"
        :key="a.id"
        :content="a"
        @favorite="toggleFavorite"
      />
    </div>

    <!--
⚠
 Nenhum artigo encontrado -->
    <div v-else class="text-center text-grey q-mt-xl">Nenhum artigo encontrado.</div>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import EducationService from 'src/services/EducationService'
import EducationArticleCard from 'src/components/EducationLibraryCard.vue'

const router = useRouter()
const $q = useQuasar()
const articles = ref([])
const search = ref('')
const userEmail = localStorage.getItem('email') || 'teste@teste.com'

//  Carregar apenas artigos aprovados
const loadArticles = async () => {
  try {
    const response = await EducationService.GetApprovedEducations(userEmail)
    articles.value = (response.data || []).filter((c) => c.contentType === 'Artigo')
    console.log('📚 Artigos carregados:', articles.value.length)
  } catch (err) {
    console.error(err)
    $q.notify({ type: 'negative', message: 'Erro ao carregar artigos' })
  }
}

//  Filtro
const filteredArticles = computed(() => {
  if (!search.value) return articles.value
  const query = search.value.toLowerCase()
  return articles.value.filter(
    (a) =>
      (a.title || '').toLowerCase().includes(query) ||
      (a.description || '').toLowerCase().includes(query) ||
      (a.author || '').toLowerCase().includes(query) ||
      (a.tags || '').toLowerCase().includes(query),
  )
})

// Favoritar
const toggleFavorite = async (contentId) => {
  try {
    await EducationService.ToggleEducationFavorite(contentId, userEmail)
    $q.notify({ type: 'positive', message: 'Favorito atualizado!' })
  } catch (err) {
    console.error(err)
    $q.notify({ type: 'negative', message: 'Erro ao atualizar favorito' })
  }
}

onMounted(() => loadArticles())
</script>

<style scoped>
.search-input {
  width: 300px;
  max-width: 100%;
}
</style>
