<template>
  <q-card class="q-mt-md q-pa-sm bg-grey-3">
    <div class="row items-center justify-between">
      <div class="col">
        <span v-if="phrase.length">
          {{ phrase.map((p) => p.word).join(' ') }}
        </span>
        <span v-else class="text-grey">Toque nos pictogramas para formar uma frase...</span>
      </div>
      <div class="col-auto">
        <q-btn flat icon="volume_up" color="primary" @click="$emit('speak')" />
        <q-btn flat icon="clear" color="negative" @click="$emit('clear')" />
      </div>
    </div>
  </q-card>
</template>

<script setup>
defineProps({
  phrase: Array,
})
</script>
