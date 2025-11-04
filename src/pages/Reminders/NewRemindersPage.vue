<template>
  <q-page class="cadastro-lembrete-page q-pa-md">
    <!-- Header -->
    <div class="row items-center q-mb-md">
      <q-btn flat round dense icon="arrow_back" @click="$router.push('/lembretes')" />
      <div class="text-h7 q-ml-sm">CADASTRAR LEMBRETE</div>
    </div>

    <!-- Formulário -->
    <q-form @submit.prevent="onSubmit" class="q-gutter-md">
      <q-input v-model="form.Title" label="Título" outlined required />
      <q-input v-model="form.Description" label="Descrição" type="textarea" outlined required />
      <q-input v-model="form.Date" label="Data" type="date" outlined required />
      <q-input v-model="form.Time" label="Horário" type="time" outlined required />

      <!-- Botão salvar -->
      <div class="row justify-center q-mt-lg">
        <q-btn
          label="Salvar"
          :style="{ backgroundColor: 'var(--system-color)' }"
          type="submit"
          rounded
          class="q-px-xl"
          :loading="loading"
        />
      </div>
    </q-form>
  </q-page>
</template>

<script>
import ReminderServices from 'src/services/ReminderServices'

export default {
  name: 'CadastroLembretePage',
  data() {
    return {
      form: {
        Title: '',
        Description: '',
        Date: '',
        Time: '',
        UserCreation: localStorage.getItem('email') || '',
        Active: 1,
      },
      loading: false,
    }
  },
  methods: {
    async onSubmit() {
      this.loading = true
      try {
        console.log('LEMBRETES: ', this.form)
        await ReminderServices.CreateReminder(this.form)
        this.$q.notify({
          type: 'positive',
          message: 'Lembrete cadastrado com sucesso!',
        })
        this.$router.back()
      } catch (err) {
        console.error('Erro ao cadastrar lembrete:', err)
        this.$q.notify({
          type: 'negative',
          message: 'Erro ao cadastrar lembrete',
        })
      } finally {
        this.loading = false
      }
    },
  },
}
</script>

<style scoped>
.cadastro-lembrete-page {
  min-height: 100vh;
}
</style>
