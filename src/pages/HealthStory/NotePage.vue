<template>
  <q-page class="cadastro-anotacao-page q-pa-md">
    <!-- Header -->
    <div class="row items-center q-mb-md">
      <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
      <div class="text-h7 q-ml-sm">
        {{ isEdit ? 'EDITAR ANOTAÇÃO' : 'ADICIONAR ANOTAÇÃO' }}
      </div>
    </div>

    <!-- Formulário -->
    <q-form @submit.prevent="onSubmit" class="q-gutter-md">
      <q-input v-model="form.title" label="Título" outlined required />
      <q-input v-model="form.text" label="Texto" type="textarea" outlined required />

      <!-- Botão salvar -->
      <div class="row justify-center q-mt-lg">
        <q-btn
          label="Salvar"
          :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
          type="submit"
          rounded
          class="q-px-xl"
        />
      </div>
    </q-form>
  </q-page>
</template>

<script>
import HealthStoryServices from 'src/services/HealthStoryService'

export default {
  name: 'CadastroAnotacaoPage',
  props: {
    noteId: {
      type: [String, Number],
      default: null,
    },
  },
  data() {
    return {
      form: {
        title: '',
        text: '',
      },
      isEdit: false,
      userEmail: localStorage.getItem('email') || '',
    }
  },
  async created() {
    const id = this.noteId || this.$route.params.noteId
    if (id) {
      this.isEdit = true
      const note = await HealthStoryServices.GetNote(id)
      console.log(note)
      if (note && note.data) {
        this.form.title = note.data.title
        this.form.text = note.data.description
      }
    }
  },

  methods: {
    async onSubmit() {
      try {
        if (!this.userEmail) {
          this.$q.notify({
            type: 'negative',
            message: 'Usuário não autenticado.',
          })
          return
        }

        const noteData = {
          title: this.form.title,
          description: this.form.text, // ← corresponde ao campo da API
          userCreation: this.userEmail,
          dateCreation: new Date().toISOString(),
        }

        if (this.isEdit) {
          await HealthStoryServices.UpdateNote(this.noteId, noteData)
          this.$q.notify({ type: 'positive', message: 'Anotação atualizada!' })
        } else {
          await HealthStoryServices.CreateNote(noteData)
          this.$q.notify({ type: 'positive', message: 'Anotação criada!' })
        }

        this.$router.push('/anotacoes')
      } catch (err) {
        this.$q.notify({ type: 'negative', message: 'Erro ao salvar anotação.' })
        console.error(err)
      }
    },
  },
}
</script>

<style scoped>
.cadastro-anotacao-page {
  min-height: 100vh;
}
</style>
