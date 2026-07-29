<template>
  <q-page padding>
    <!-- Cabeçalho -->
    <div class="row items-center q-mb-md">
      <q-btn flat round dense icon="arrow_back" @click="$router.push('/home')" />
      <div class="text-h6 q-ml-sm">FÓRUNS</div>
    </div>

    <!-- Grid de categorias -->
    <div class="menu-grid">
      <q-card
        v-for="c in categories"
        :key="c.id"
        class="menu-card text-white"
        :class="{ 'menu-card--wide': isAcolhimento(c.name) }"
        clickable
        @click="$router.push({ name: 'forum-threads', params: { categoryId: c.id } })"
      >
        <q-card-section class="text-center">
          <q-icon :name="getIcon(c.name)" size="48px" color="white" class="q-mb-sm" />
          <div class="text-subtitle1 text-weight-bold">{{ c.name }}</div>
          <div class="text-caption">{{ getDescription(c.name) }}</div>
        </q-card-section>
      </q-card>
    </div>

    <q-inner-loading :showing="loading">
      <q-spinner color="primary" size="40px" />
    </q-inner-loading>
  </q-page>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { ForumService } from 'src/services/ForumService'

const categories = ref([])
const loading = ref(true)

function getIcon(name) {
  const n = name.toLowerCase()
  if (n.includes('acolh')) return 'volunteer_activism'
  if (n.includes('edu')) return 'school'
  if (n.includes('autis')) return 'diversity_1'
  if (n.includes('famil')) return 'family_restroom'
  if (n.includes('encon')) return 'groups'
  return 'forum'
}

function getDescription(name) {
  const n = name.toLowerCase()
  if (n.includes('acolh')) return 'Apoio e experiências compartilhadas'
  if (n.includes('edu')) return 'Práticas, dúvidas e recursos educativos'
  if (n.includes('autis')) return 'Trocas entre pessoas autistas'
  if (n.includes('famil')) return 'Espaço de diálogo entre familiares'
  if (n.includes('encon')) return 'Eventos e interações presenciais'
  return 'Discussões e trocas de conhecimento'
}

function isAcolhimento(name) {
  return name.toLowerCase().includes('acolh')
}

onMounted(async () => {
  try {
    categories.value = await ForumService.getCategories()
  } catch (e) {
    console.error('Erro ao carregar categorias do fórum:', e)
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
/* GRID */
.menu-grid {
  display: grid;
  grid-template-columns: 1fr; /* mobile */
  gap: 12px;
  width: 100%;
  margin: 0 auto;
}

/* CARD – azul igual ao SOS */
.menu-card {
  height: 120px;
  border-radius: 14px;
  cursor: pointer;
  background-color: #4da3d9; /* 🔵 mesma cor do botão SOS */
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}

.menu-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.18);
}

/* DESKTOP */
@media (min-width: 601px) {
  .menu-grid {
    grid-template-columns: repeat(2, minmax(150px, 1fr));
    max-width: 900px;
    gap: 16px;
  }

  .menu-card--wide {
    grid-column: 1 / -1;
  }
}

/* MOBILE */
@media (max-width: 600px) {
  .menu-card {
    height: 110px;
  }
}
</style>
