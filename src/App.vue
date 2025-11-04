<template>
  <div>
    <router-view />
    <LeitorTela />
  </div>
</template>

<script setup>
import LeitorTela from 'src/components/LeitorTela.vue'
import { applySystemColor } from 'src/utils/systemTheme'
import { useQuasar } from 'quasar'
import { onMounted } from 'vue'

// Aplica a cor base CSS
applySystemColor()

// Inicializa Quasar
const $q = useQuasar()

// Aplica a cor do localStorage após o Quasar estar pronto
onMounted(() => {
  const savedColor = localStorage.getItem('systemColor')
  if (savedColor && $q.colors) {
    $q.colors.setBrand('primary', savedColor)
  }
})
</script>
