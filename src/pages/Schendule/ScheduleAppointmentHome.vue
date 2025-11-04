<template>
  <q-page class="consultas-page q-pa-md">
    <!-- Botão Voltar -->
    <div class="row items-center q-mb-md">
      <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
      <span class="text-bold text-primary text-h6 q-ml-sm">CONSULTAS</span>
    </div>

    <!-- Campo de busca -->
    <q-input outlined rounded dense v-model="search" placeholder="Busque por áreas" class="q-mb-md">
      <template v-slot:append>
        <q-icon name="search" />
      </template>
    </q-input>

    <!-- Cards -->
    <div class="row q-col-gutter-md">
      <div v-for="item in filteredItems" :key="item.label" class="col-6 col-sm-4 col-md-3">
        <q-card
          class="text-white cursor-pointer text-center q-pa-md flex flex-center column card-item"
          flat
          bordered
          v-ripple
          :style="{ backgroundColor: 'var(--system-color)' }"
          @click="goTo(item.route)"
        >
          <q-icon :name="item.icon" size="48px" />
          <div class="text-subtitle2 q-mt-sm">{{ item.label }}</div>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script>
export default {
  data() {
    return {
      search: '',
      items: [
        { icon: 'favorite', label: 'Cardiologista', route: '/consulta/cardiologista' },
        { icon: 'medical_services', label: 'Dentista', route: '/consulta/dentista' },
        { icon: 'healing', label: 'Fisioterapeuta', route: '/consulta/fisioterapeuta' },
        { icon: 'record_voice_over', label: 'Fonoaudiólogo', route: '/consulta/fonoaudiologo' },
        { icon: 'restaurant', label: 'Nutricionista', route: '/consulta/nutricionista' },
        { icon: 'child_care', label: 'Pediatra', route: '/consulta/pediatra' },
        { icon: 'school', label: 'Psicopedagogo', route: '/consulta/psicopedagogo' },
        { icon: 'psychology', label: 'Psicólogo', route: '/consulta/psicologo' },
        { icon: 'self_improvement', label: 'Psiquiatra', route: '/consulta/psiquiatra' },
        { icon: 'favorite_border', label: 'Terapeuta', route: '/consulta/terapeuta' },
        { icon: 'groups', label: 'Assistente Social', route: '/consulta/assistente-social' },
      ],
    }
  },
  computed: {
    filteredItems() {
      if (!this.search) return this.items
      return this.items.filter((item) =>
        item.label.toLowerCase().includes(this.search.toLowerCase()),
      )
    },
  },
  methods: {
    goTo(route) {
      if (route) {
        this.$router.push(route)
      }
    },
  },
}
</script>

<style scoped>
.consultas-page {
  min-height: 100vh;
  background-color: #fff;
}

.card-item {
  border-radius: 12px;
  min-height: 120px;
}
</style>
