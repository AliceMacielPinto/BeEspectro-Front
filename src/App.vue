<template>
  <div>
    <router-view />
    <LeitorTela />
  </div>
</template>

<script>
import LeitorTela from 'src/components/LeitorTela.vue'
export default {
  components: { LeitorTela },
}
</script>
