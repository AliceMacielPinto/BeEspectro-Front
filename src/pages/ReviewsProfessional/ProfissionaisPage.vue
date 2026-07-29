<template>
  <q-page padding>
    <!-- Header igual consultas -->
    <div class="row items-center q-mb-md">
      <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
      <div class="text-h6 q-ml-sm">PROFISSIONAIS</div>
    </div>

    <!-- Campo de busca (cápsula igual consultas) -->
    <q-input
      outlined
      dense
      rounded
      v-model="search"
      placeholder="Busque por áreas"
      class="q-mb-lg search-pill"
      debounce="300"
      clearable
    >
      <template v-slot:append>
        <q-icon name="search" color="grey-7" />
      </template>
    </q-input>

    <!-- Grid de especialidades -->
    <div class="row q-col-gutter-md">
      <div
        v-for="item in filteredSpecialties"
        :key="item.label"
        class="col-xs-6 col-sm-4 col-md-3 col-lg-3 flex flex-center"
      >
        <q-card
          class="specialty-card column flex flex-center"
          flat
          bordered
          v-ripple
          :style="{ backgroundColor: 'var(--system-color)' }"
          @click="goToSpecialty(item.label)"
        >
          <q-icon :name="item.icon" size="40px" class="text-white" />

          <div class="text-white text-center text-bold q-mt-sm text-body2">
            {{ item.label }}
          </div>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

export default {
  name: 'ProfessionalsPage',
  setup() {
    const router = useRouter()
    const search = ref('')

    const specialties = ref([
      { icon: 'fa-solid fa-heart-pulse', label: 'Cardiologista' },
      { icon: 'fa-solid fa-tooth', label: 'Dentista' },
      { icon: 'fa-solid fa-person-walking', label: 'Fisioterapeuta' },
      { icon: 'fa-solid fa-ear-listen', label: 'Fonoaudiólogo' },
      { icon: 'fa-solid fa-apple-whole', label: 'Nutricionista' },
      { icon: 'fa-solid fa-baby', label: 'Pediatra' },
      { icon: 'fa-solid fa-graduation-cap', label: 'Psicopedagogo' },
      { icon: 'fa-solid fa-brain', label: 'Psicólogo' },
      { icon: 'fa-solid fa-user-doctor', label: 'Psiquiatra' },
      { icon: 'fa-solid fa-hand-holding-heart', label: 'Terapeuta' },
      { icon: 'fa-solid fa-people-group', label: 'Assistente Social' },
    ])

    const filteredSpecialties = computed(() => {
      if (!search.value) return specialties.value
      return specialties.value.filter((s) =>
        s.label.toLowerCase().includes(search.value.toLowerCase()),
      )
    })

    function goToSpecialty(specialty) {
      router.push(`/professionals/${specialty.toLowerCase()}`)
    }

    return {
      search,
      specialties,
      filteredSpecialties,
      goToSpecialty,
    }
  },
}
</script>

<style scoped>
/* Busca igual consultas */
.search-pill {
  background: white !important;
}

.search-pill input {
  border-radius: 30px !important;
  background: white !important;
  padding-left: 14px !important;
  padding-right: 14px !important;
  height: 44px !important;
  font-size: 15px;
}

/* Cards iguais ao padrão visual */
.specialty-card {
  width: 100%;
  height: 120px;
  border-radius: 16px;
  cursor: pointer;
}
</style>
