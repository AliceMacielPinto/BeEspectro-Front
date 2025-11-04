<template>
  <q-page padding>
    <div class="text-h6 q-mb-md">💬 Comunicação com Cuidadores</div>

    <div class="chat-container q-pa-sm bg-grey-3 rounded-borders">
      <div
        v-for="msg in messages"
        :key="msg.id"
        class="q-mb-sm"
        :class="msg.sender === 'user' ? 'text-right' : 'text-left'"
      >
        <q-chip
          :color="msg.sender === 'user' ? 'primary' : 'grey-5'"
          text-color="white"
          class="q-pa-sm"
          @click="speakText(msg.text)"
        >
          {{ msg.text }}
        </q-chip>
      </div>
    </div>

    <div class="row q-mt-md items-center">
      <q-input v-model="newMessage" label="Digite ou monte sua mensagem" outlined class="col" />
      <q-btn
        flat
        icon="send"
        :style="{ backgroundColor: 'var(--system-color)' }"
        @click="sendMessage"
        class="q-ml-sm"
      />
    </div>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import CommunicationServices from 'src/services/CommunicationServices'

const messages = ref([])
const newMessage = ref('')
const userId = 1 // 🔸 Ajuste para o usuário logado

const loadMessages = async () => {
  const response = await CommunicationServices.GetMessages(userId)
  messages.value = response.data
}

const sendMessage = async () => {
  if (!newMessage.value.trim()) return

  const msg = {
    userId,
    text: newMessage.value,
    sender: 'user',
  }

  await CommunicationServices.SendMessage(msg)
  messages.value.push(msg)
  newMessage.value = ''
}

const speakText = (text) => {
  const utter = new SpeechSynthesisUtterance(text)
  utter.lang = 'pt-BR'
  speechSynthesis.speak(utter)
}

onMounted(loadMessages)
</script>

<style scoped>
.chat-container {
  max-height: 60vh;
  overflow-y: auto;
}
</style>
