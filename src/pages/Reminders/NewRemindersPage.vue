<template>
  <q-page class="cadastro-lembrete-page q-pa-md">
    <!-- Header -->
    <div class="row items-center q-mb-md">
      <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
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
        <q-btn label="Salvar" color="primary" type="submit" rounded class="q-px-xl" />
      </div>
    </q-form>
  </q-page>
</template>

<script>
export default {
  name: 'CadastroLembretePage',
  data() {
    return {
      form: {
        Title: '',
        Description: '',
        Date: '',
        Time: '',
      },
    }
  },
  methods: {
    onSubmit() {
      // Aqui você pode enviar os dados para seu serviço ou salvar localmente
      console.log('Lembrete cadastrado:', this.form)
      this.$q.notify({ type: 'positive', message: 'Lembrete cadastrado com sucesso!' })
      this.$router.back()
    },
  },
}
</script>

<style scoped>
.cadastro-lembrete-page {
  min-height: 100vh;
}
</style>
