<template>
  <q-page class="nova-emocao-page q-pa-md">
    <!-- Header -->
    <div class="row items-center q-mb-md">
      <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
      <div class="text-h7 q-ml-sm">NOVA EMOÇÃO</div>
    </div>

    <!-- Formulário -->
    <q-form @submit.prevent="onSubmit" class="q-gutter-md">
      <q-input v-model="form.title" label="Título" outlined required />

      <!-- Emoji -->
      <q-input v-model="form.emoji" label="Emoji" outlined clearable hint="Digite ou cole um emoji">
        <template v-slot:append>
          <q-icon name="emoji_emotions" />
        </template>
      </q-input>

      <q-input v-model="form.description" label="Descrição" outlined type="textarea" />

      <!-- Situações -->
      <div>
        <div class="text-subtitle2 q-mb-sm">Situação em que pode ocorrer</div>

        <div v-for="(s, index) in form.situations" :key="index" class="row items-center q-mb-sm">
          <q-input
            v-model="form.situations[index]"
            outlined
            dense
            class="col"
            placeholder="Descreva a situação"
          />
          <q-btn
            flat
            dense
            icon="delete"
            color="negative"
            class="q-ml-sm"
            @click="removeSituation(index)"
          />
        </div>

        <q-btn
          label="Adicionar"
          :style="{ backgroundColor: 'var(--system-color)' }"
          outline
          icon="add"
          @click="addSituation"
        />
      </div>

      <!-- Ações -->
      <div class="q-mt-md">
        <div class="text-subtitle2 q-mb-sm">O que fazer com esta emoção?</div>

        <div v-for="(a, index) in form.actions" :key="index" class="row items-center q-mb-sm">
          <q-input
            v-model="form.actions[index]"
            outlined
            dense
            class="col"
            placeholder="Descreva a ação"
          />
          <q-btn
            flat
            dense
            icon="delete"
            color="negative"
            class="q-ml-sm"
            @click="removeAction(index)"
          />
        </div>

        <q-btn
          label="Adicionar"
          :style="{ backgroundColor: 'var(--system-color)' }"
          outline
          icon="add"
          @click="addAction"
        />
      </div>

      <!-- Cor -->
      <div>
        <div class="text-caption q-mb-xs">Cor</div>
        <q-color v-model="form.color" format-model="hex" />
      </div>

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
//import EmotionServices from 'src/services/EmotionServices'
import EmotionRegulationServices from 'src/services/EmotionRegulation'

export default {
  name: 'NovaEmocaoPage',
  data() {
    return {
      form: {
        title: '',
        emoji: '',
        color: '#2196f3',
        description: '',
        situations: [],
        actions: [],
      },
      newSituation: '',
      newAction: '',
      userEmail: localStorage.getItem('email') || '',
    }
  },
  methods: {
    addSituation() {
      this.form.situations.push('')
    },
    removeSituation(index) {
      this.form.situations.splice(index, 1)
    },
    addAction() {
      this.form.actions.push('')
    },
    removeAction(index) {
      this.form.actions.splice(index, 1)
    },

    async onSubmit() {
      try {
        if (!this.userEmail) {
          this.$q.notify({ type: 'negative', message: 'Usuário não autenticado.' })
          return
        }

        // Monta o objeto da emoção completo com situações e ações
        const emotion = {
          title: this.form.title,
          emotionImage: this.form.emoji, // precisa ser "emotionImage"
          color: this.form.color,
          description: this.form.description,
          dateCreation: new Date().toISOString(),
          userCreation: this.userEmail,
          emotionSituation: this.form.situations.map((s) => ({
            description: s,
            dateCreation: new Date().toISOString(),
            userCreation: this.userEmail,
          })),
          emotionToDo: this.form.actions.map((a) => ({
            description: a,
            dateCreation: new Date().toISOString(),
            userCreation: this.userEmail,
          })),
        }

        // Envia para o endpoint
        await EmotionRegulationServices.CreateEmotion(emotion)

        this.$q.notify({ type: 'positive', message: 'Emoção salva com sucesso!' })
        this.$router.push('/emocoes')
      } catch (err) {
        console.error(err)
        this.$q.notify({ type: 'negative', message: 'Erro ao salvar emoção.' })
      }
    },
  },
}
</script>

<style scoped>
.nova-emocao-page {
  min-height: 100vh;
}
</style>
