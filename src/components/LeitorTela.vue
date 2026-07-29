<template>
  <div
    class="fixed right-4 flex flex-column items-center z-top"
    :style="{ bottom: 'calc(env(safe-area-inset-bottom) + 16px)' }"
  >
    <!-- Botão principal: iniciar leitura -->
    <q-btn
      fab
      icon="volume_up"
      @click="lerPagina"
      title="Ler conteúdo da tela"
      class="q-mb-sm"
      :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
    />

    <!-- Pausar -->
    <q-btn
      fab-mini
      color="secondary"
      icon="pause"
      @click="pausarLeitura"
      title="Pausar leitura"
      class="q-mb-sm"
      v-if="lendo"
    />

    <!-- Retomar -->
    <q-btn
      fab-mini
      color="secondary"
      icon="play_arrow"
      @click="retomarLeitura"
      title="Retomar leitura"
      class="q-mb-sm"
      v-if="pausado"
    />

    <!-- Parar -->
    <q-btn
      fab-mini
      color="negative"
      icon="stop"
      @click="pararLeitura"
      title="Parar leitura"
      v-if="lendo || pausado"
    />
  </div>
</template>

<script>
export default {
  name: 'LeitorTela',
  data() {
    return {
      lendo: false,
      pausado: false,
      sintese: null,
    }
  },
  methods: {
    lerPagina() {
      // Interrompe qualquer leitura anterior
      window.speechSynthesis.cancel()
      this.lendo = false
      this.pausado = false

      // Clona o corpo para limpar elementos visuais
      const clone = document.body.cloneNode(true)
      clone.querySelectorAll('i, svg, q-icon, button, [role="img"]').forEach((el) => el.remove())
      const texto = clone.innerText.trim()

      if (!texto) {
        const aviso = new SpeechSynthesisUtterance('Nenhum conteúdo de texto encontrado na tela.')
        aviso.lang = 'pt-BR'
        window.speechSynthesis.speak(aviso)
        return
      }

      // Cria a fala
      this.sintese = new SpeechSynthesisUtterance(texto)
      this.sintese.lang = 'pt-BR'
      this.sintese.rate = 1
      this.sintese.pitch = 1
      this.sintese.volume = 1

      // Eventos para controle visual
      this.sintese.onstart = () => {
        this.lendo = true
        this.pausado = false
      }
      this.sintese.onend = () => {
        this.lendo = false
        this.pausado = false
      }
      this.sintese.onerror = () => {
        this.lendo = false
        this.pausado = false
      }

      // Inicia leitura
      window.speechSynthesis.speak(this.sintese)
    },

    pausarLeitura() {
      if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
        window.speechSynthesis.pause()
        this.pausado = true
        this.lendo = false
      }
    },

    retomarLeitura() {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume()
        this.pausado = false
        this.lendo = true
      }
    },

    pararLeitura() {
      window.speechSynthesis.cancel()
      this.lendo = false
      this.pausado = false
    },
  },
}
</script>
