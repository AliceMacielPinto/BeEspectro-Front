<template>
  <q-page padding class="thread-page">
    <ForumThreadPage :thread-id="threadId" :initial-title="initialTitle" />
  </q-page>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import ForumThreadPage from 'components/ForumThreadPage.vue'

const route = useRoute()
const threadId = computed(() => Number(route.params.threadId))
const initialTitle = computed(() => String(route.query.title || ''))
</script>

<style scoped>
.thread-page {
  background: #f6f9fc;
  min-height: 100vh;
}
</style>
