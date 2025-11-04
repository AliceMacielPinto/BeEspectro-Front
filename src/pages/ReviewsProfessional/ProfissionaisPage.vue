<template>
  <q-page padding>
    <!-- Voltar -->
    <q-btn
      flat
      dense
      icon="arrow_back"
      label="Voltar"
      class="q-mt-sm text-subtitle1"
      @click="$router.push('/home')"
    />

    <!-- Título -->
    <h5 class="text-bold">PROFISSIONAIS</h5>

    <!-- Busca -->
    <q-input
      filled
      v-model="search"
      placeholder="Busque por áreas"
      class="q-mb-lg"
      debounce="300"
      clearable
    >
      <template v-slot:append>
        <q-icon name="search" />
      </template>
    </q-input>

    <!-- Grid de especialidades -->
    <div class="row q-col-gutter-md">
      <div
        v-for="item in filteredSpecialties"
        :key="item.label"
        class="col-xs-4 col-sm-4 col-md-4 col-lg-4 flex flex-center column"
      >
        <q-card
          class="text-white flex flex-center"
          style="width: 100%; height: 120px; border-radius: 12px; cursor: pointer"
          flat
          bordered
          v-ripple
          :style="{ backgroundColor: 'var(--system-color)' }"
          @click="goToSpecialty(item.label)"
        >
          <q-icon :name="item.icon" size="40px" />
        </q-card>
        <!-- Texto abaixo -->
        <div class="text-center text-bold text-black q-mt-sm text-body2">
          {{ item.label }}
        </div>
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
