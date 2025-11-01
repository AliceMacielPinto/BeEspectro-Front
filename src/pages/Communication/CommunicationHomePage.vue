<template>
  <q-page padding class="bg-grey-2">
    <!-- Cabeçalho -->
    <div class="row items-center q-mb-lg">
      <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
      <div class="text-h6 text-primary q-ml-md">Modo de Comunicação</div>
    </div>

    <!-- Cards de funcionalidades -->
    <div class="row q-col-gutter-md">
      <div class="col-xs-12 col-sm-6 col-md-3" v-for="item in menuItems" :key="item.label">
        <q-card
          class="q-pa-md hover-card cursor-pointer flex flex-center flex-column"
          @click="$router.push(item.route)"
        >
          <q-icon :name="item.icon" size="56px" class="q-mb-md text-primary" />
          <div class="text-subtitle1 text-center">{{ item.label }}</div>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script setup>
const menuItems = [
  { label: 'Categorias', icon: 'category', route: '/communication/categories' },
  { label: 'Frases', icon: 'edit_note', route: '/communication/phrase-builder' } /*
  { label: 'Favoritos', icon: 'star', route: '/communication/favorites' },
  { label: 'Chat', icon: 'chat', route: '/communication/chat' },*/,
]
</script>

<style scoped>
.hover-card {
  transition:
    transform 0.2s,
    box-shadow 0.3s;
  border-radius: 16px;
  min-height: 150px;
}
.hover-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
}
</style>
