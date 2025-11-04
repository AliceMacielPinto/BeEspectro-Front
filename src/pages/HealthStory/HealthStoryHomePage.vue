<template>
  <q-page class="historico-page q-pa-md">
    <!-- Botão Voltar -->
    <div class="row items-center q-mb-md">
      <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
      <span class="text-bold text-h6 q-ml-sm">Histórico de saúde</span>
    </div>

    <!-- Grid de opções -->
    <div class="row q-col-gutter-md">
      <div class="col-6 col-sm-4" v-for="item in items" :key="item.label">
        <router-link :to="item.route" style="text-decoration: none" class="full-width">
          <q-card
            class="text-white cursor-pointer text-center q-pa-lg flex flex-center column"
            flat
            bordered
            v-ripple
            :style="{ backgroundColor: 'var(--system-color)' }"
          >
            <q-icon :name="item.icon" size="48px" />
            <div class="text-subtitle1 q-mt-sm">{{ item.label }}</div>
          </q-card>
        </router-link>
      </div>
    </div>
  </q-page>
</template>

<script>
export default {
  name: 'HistoricoSaude',
  data() {
    return {
      items: [
        { icon: 'assignment', label: 'Exames', route: '/exames' },
        { icon: 'event', label: 'Consultas', route: '/consultas' },
        { icon: 'psychology', label: 'Terapias', route: '/health-history/therapies' },
        { icon: 'healing', label: 'Tratamentos', route: '/health-history/treatments' },
        { icon: 'medication', label: 'Medicamentos', route: '/medicamentos' },
        { icon: 'notes', label: 'Anotações', route: '/anotacoes' },
      ],
    }
  },
}
</script>

<style scoped>
.historico-page {
  min-height: 100vh;
  background-color: #ffffff;
}

.q-card {
  min-height: 130px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  border-radius: 12px;
}
</style>
