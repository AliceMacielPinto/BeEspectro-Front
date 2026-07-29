<template>
  <q-page class="q-pa-md bg-grey-2 flex column">
    <div class="row items-center justify-start q-mb-md">
      <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
      <div class="text-h6 q-ml-sm">Assistente Virtual</div>
    </div>

    <!-- Área de mensagens -->
    <div class="chat-box scroll q-pa-sm" ref="chatBox">
      <div
        v-for="(msg, index) in messages"
        :key="index"
        class="q-mb-md"
        :class="msg.sender === 'user' ? 'text-right' : 'text-left'"
      >
        <q-chat-message
          :text="[msg.text]"
          :sent="msg.sender === 'user'"
          :bg-color="msg.sender === 'user' ? 'primary' : 'white'"
          :text-color="msg.sender === 'user' ? 'white' : 'black'"
          :stamp="msg.time"
        />
      </div>
    </div>

    <!-- Campo de digitação -->
    <div class="q-mt-auto row q-col-gutter-sm">
      <div class="col">
        <q-input
          v-model="userMessage"
          placeholder="Digite sua mensagem..."
          outlined
          rounded
          dense
          @keyup.enter="sendMessage"
        />
      </div>
      <div class="col-auto">
        <q-btn
          icon="send"
          :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
          round
          dense
          @click="sendMessage"
          :disable="loading || !userMessage.trim()"
        />
      </div>
    </div>
  </q-page>
</template>

<script>
import AiServices from 'src/services/AiServices'
import { date } from 'quasar'

export default {
  name: 'AiChatPage',
  data() {
    return {
      userMessage: '',
      messages: [],
      loading: false,
    }
  },
  methods: {
    // Função para remover apenas pontuações
    normalizeText(text) {
      return (
        text
          // mantém os acentos
          .replace(/[^\w\sáàãâéèêíïóôõöúçñÁÀÃÂÉÈÍÏÓÔÕÖÚÇÑ]/g, '') // remove pontuações
          .trim()
      )
    },

    async sendMessage() {
      if (!this.userMessage.trim()) return

      const originalText = this.userMessage.trim()
      const text = this.normalizeText(originalText) // aplica normalização
      const time = date.formatDate(Date.now(), 'HH:mm')

      // Adiciona mensagem do usuário (com o texto original)
      this.messages.push({
        text: originalText,
        sender: 'user',
        time,
      })

      this.userMessage = ''
      this.loading = true

      try {
        // Monta o JSON correto para a API
        const body = {
          question: text, // envia texto normalizado
          answer: '',
        }

        const { data } = await AiServices.Ask(body)

        // Exibe a resposta
        this.messages.push({
          text: data.answer || 'Desculpe, não consegui entender sua pergunta.',
          sender: 'ai',
          time: date.formatDate(Date.now(), 'HH:mm'),
        })
      } catch (error) {
        console.error('Erro ao se comunicar com a IA:', error)
        this.messages.push({
          text: '❌ Ocorreu um erro ao se conectar com o assistente.',
          sender: 'ai',
          time: date.formatDate(Date.now(), 'HH:mm'),
        })
      } finally {
        this.loading = false
        this.scrollToBottom()
      }
    },

    scrollToBottom() {
      this.$nextTick(() => {
        const chatBox = this.$refs.chatBox
        if (chatBox) chatBox.scrollTop = chatBox.scrollHeight
      })
    },
  },
}
</script>

<style scoped>
.chat-box {
  flex: 1;
  overflow-y: auto;
  max-height: 75vh;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}
</style>
