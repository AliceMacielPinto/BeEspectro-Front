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

    <!-- Título -->
    <h5 class="text-bold q-mb-lg">FÓRUNS</h5>

    <!-- Grid de categorias -->
    <div class="menu-grid">
      <q-card
        v-for="c in categories"
        :key="c.id"
        class="menu-card text-white"
        :class="{ 'menu-card--wide': isAcolhimento(c.name) }"
        clickable
        :style="{ backgroundColor: 'var(--system-color)' }"
        @click="$router.push({ name: 'forum-threads', params: { categoryId: c.id } })"
      >
        <q-card-section class="text-center">
          <q-icon :name="getIcon(c.name)" size="56px" color="white" class="q-mb-sm" />
          <div class="text-h6">{{ c.name }}</div>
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
import ForumService from 'src/services/ForumService'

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
    categories.value = await ForumService.GetCategories() // agora retorna só o array
  } catch (e) {
    console.error('Erro ao carregar categorias do fórum:', e)
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.menu-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(260px, 1fr));
  gap: 24px;
  width: 100%;
  max-width: 1000px;
  margin: 0 auto;
}

.menu-card {
  height: 180px;
  border-radius: 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}
.menu-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
}

/* Faz o "Acolhimento" ocupar 2 colunas */
@media (min-width: 601px) {
  .menu-card--wide {
    grid-column: 1 / -1;
  }
}

/* Responsivo para mobile */
@media (max-width: 600px) {
  .menu-grid {
    grid-template-columns: 1fr;
    max-width: 560px;
  }
}
</style>
