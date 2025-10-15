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
      <h5 class="text-primary text-bold">Cursos</h5>

      <!--
�
�
 Busca -->
      <q-input
        v-model="search"
        outlined
        dense
        debounce="400"
        placeholder="Buscar curso..."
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
 Lista de cursos -->
    <div v-if="filteredCourses.length">
      <div v-for="c in filteredCourses" :key="c.id" class="q-mb-lg">
        <EducationCard :content="c" @favorite="toggleFavorite" />
      </div>
    </div>

    <!--
⚠
 Nenhum curso -->
    <div v-else class="text-center text-grey q-mt-xl">Nenhum curso disponível no momento.</div>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import EducationService from 'src/services/EducationService'
import EducationCard from 'src/components/EducationCard.vue'

const router = useRouter()
const $q = useQuasar()

// ---------------- STATE ----------------
const userEmail = localStorage.getItem('email') || 'teste@teste.com'
const courses = ref([])
const search = ref('')

// ---------------- FILTER ----------------
const filteredCourses = computed(() => {
  const q = search.value.toLowerCase()
  return courses.value.filter(
    (c) =>
      (c.title || '').toLowerCase().includes(q) ||
      (c.description || '').toLowerCase().includes(q) ||
      (c.author || '').toLowerCase().includes(q),
  )
})

// ---------------- LOAD ----------------
const loadCourses = async () => {
  try {
    const response = await EducationService.GetCourses(null, userEmail)
    courses.value = response.data || []
    console.log(' 🎓 Cursos carregados:', courses.value.length)
  } catch (err) {
    console.error(' ❌ Erro ao carregar cursos:', err)
    $q.notify({ type: 'negative', message: 'Erro ao carregar cursos.' })
  }
}

// ---------------- FAVORITO ----------------
const toggleFavorite = async (id) => {
  try {
    await EducationService.ToggleEducationFavorite(id, userEmail)
    $q.notify({ type: 'positive', message: 'Favorito atualizado!' })
  } catch (err) {
    console.error(' ❌ Erro ao atualizar favorito:', err)
    $q.notify({ type: 'negative', message: 'Erro ao atualizar favorito.' })
  }
}

// ---------------- INIT ----------------
onMounted(() => loadCourses())
</script>

<style scoped>
.search-input {
  width: 300px;
  max-width: 100%;
}

.q-page {
  background: #f9f9f9;
}
</style>
