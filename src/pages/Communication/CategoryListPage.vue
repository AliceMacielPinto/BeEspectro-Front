<template>
  <q-page padding class="bg-grey-2">
    <div class="row items-center justify-between q-mb-md">
      <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
      <div class="text-h6">Categorias</div>
      <q-btn
        :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
        icon="add"
        label="Nova Categoria"
        @click="showCreate = true"
      />
    </div>

    <!-- Lista de categorias -->
    <div class="row q-col-gutter-md">
      <div v-for="cat in categories" :key="cat.id" class="col-6">
        <q-card
          class="category-card cursor-pointer hover-shadow"
          @click="$router.push(`/communication/pictograms/${cat.id}`)"
        >
          <q-img
            :src="cat.iconUrl || fallbackImage"
            alt="Ícone da categoria"
            class="category-img"
            spinner-color="primary"
          />
          <q-card-section class="text-center">
            <div class="text-subtitle1 text-weight-medium">{{ cat.name }}</div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <!-- Diálogo de criação -->
    <q-dialog v-model="showCreate" persistent>
      <q-card style="min-width: 350px" class="q-pa-md">
        <div class="text-h6 q-mb-md">Nova Categoria</div>

        <q-input
          v-model="newCategory.name"
          label="Nome da Categoria"
          outlined
          dense
          clearable
          class="q-mb-md"
          :rules="[(val) => !!val || 'Digite o nome da categoria']"
        />

        <q-input
          v-model="newCategory.iconUrl"
          label="URL do Ícone"
          outlined
          dense
          clearable
          class="q-mb-md"
        />

        <q-img
          v-if="newCategory.iconUrl"
          :src="newCategory.iconUrl"
          alt="Prévia"
          class="q-mb-md rounded-borders"
          style="height: 120px; object-fit: contain"
        />

        <div class="row justify-end q-gutter-sm">
          <q-btn flat label="Cancelar" color="negative" v-close-popup />
          <q-btn
            unelevated
            label="Salvar"
            :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
            @click="createCategory"
          />
        </div>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import CommunicationServices from 'src/services/CommunicationServices'
import { Notify } from 'quasar'

const categories = ref([])
const showCreate = ref(false)
const fallbackImage = 'https://cdn-icons-png.flaticon.com/512/1828/1828884.png'

const newCategory = ref({
  name: '',
  iconUrl: '',
})

// 📦 Carrega categorias
const loadCategories = async () => {
  try {
    const response = await CommunicationServices.GetCategories()
    categories.value = response.data || []
  } catch (error) {
    console.error(error)
    Notify.create({
      message: 'Erro ao carregar categorias',
      color: 'negative',
      icon: 'error',
    })
  }
}

// ➕ Cria nova categoria
const createCategory = async () => {
  if (!newCategory.value.name) {
    Notify.create({
      message: 'Digite o nome da categoria',
      color: 'warning',
      icon: 'warning',
    })
    return
  }

  try {
    await CommunicationServices.CreateCategory(newCategory.value)
    Notify.create({
      message: 'Categoria criada com sucesso!',
      color: 'positive',
      icon: 'check_circle',
    })
    showCreate.value = false
    newCategory.value = { name: '', iconUrl: '' }
    await loadCategories()
  } catch (error) {
    console.error(error)
    Notify.create({
      message: 'Erro ao criar categoria',
      color: 'negative',
      icon: 'error',
    })
  }
}

onMounted(loadCategories)
</script>

<style scoped>
.category-card {
  transition:
    transform 0.2s,
    box-shadow 0.3s;
  border-radius: 16px;
}
.category-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
}
.category-img {
  height: 150px;
  object-fit: contain;
  background: white;
  border-radius: 16px 16px 0 0;
}
</style>
