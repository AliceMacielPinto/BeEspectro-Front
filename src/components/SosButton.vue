<template>
  <div class="draggable-fab" :style="{ top: position.top + 'px', left: position.left + 'px' }">
    <q-fab
      v-model="fabOpen"
      direction="up"
      :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
      label="SOS"
      label-position="left"
      :class="['sos-fab', { 'is-open': fabOpen }]"
      aria-label="Botão de emergência"
      v-touch-pan.prevent.mouse="onPan"
      @mousedown.stop="onPressStart"
      @mouseup.stop="onPressEnd"
      @mouseleave.stop="onPressEnd"
      @touchstart.passive.stop="onPressStart"
      @touchend.passive.stop="onPressEnd"
    >
      <q-fab-action
        :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
        icon="campaign"
        label="Acionar SOS"
        @click="openConfirm"
      />
      <q-fab-action
        :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
        icon="groups"
        label="Contatos de Emergência"
        @click="goContacts"
      />
      <q-fab-action
        :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
        icon="history"
        label="Histórico SOS"
        @click="goHistory"
      />
      <q-fab-action
        :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
        icon="tune"
        label="Configurações SOS"
        @click="goProfile"
      />
    </q-fab>
  </div>

  <q-dialog v-model="confirmOpen" persistent>
    <q-card style="min-width: 360px; max-width: 520px">
      <q-card-section class="row items-center q-gutter-sm">
        <div class="text-h6" :style="{ color: 'var(--system-color)' }">
          Confirmar alerta de emergência
        </div>
      </q-card-section>

      <q-separator />

      <q-card-section class="q-gutter-md">
        <q-input
          v-model="message"
          type="textarea"
          outlined
          autogrow
          :maxlength="600"
          label="Mensagem para os contatos"
        />
        <q-toggle
          v-model="withLocation"
          label="Incluir minha localização (se permitido pelo navegador)"
        />
        <div class="text-caption text-grey-7">
          Os contatos de emergência receberão esta mensagem e, se possível, um link de mapa com sua
          posição aproximada.
        </div>
      </q-card-section>

      <q-card-actions align="right" class="q-gutter-sm">
        <q-btn flat color="grey-7" label="Cancelar" :disable="sending" v-close-popup />
        <q-btn
          :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
          :loading="sending"
          :disable="sending"
          label="Enviar alerta"
          icon="campaign"
          @click="sendAlert"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { useRouter } from 'vue-router'
import SosService from 'src/services/SosService'

const $q = useQuasar()
const router = useRouter()

const fabOpen = ref(false)
const confirmOpen = ref(false)
const sending = ref(false)
const message = ref('Alerta de emergência enviado pelo BeEspectro.')
const withLocation = ref(true)

/* ===== Posição / arraste ===== */
const position = ref({ top: 0, left: 0 })
const startPos = { top: 0, left: 0 }
const btnSize = 56
const margin = 16
let draggingNow = false

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val))
}
function placeDefault() {
  const fabWidth = 90 // tamanho real aproximado do botão SOS
  const fabHeight = 64

  position.value.top = window.innerHeight - (fabHeight + margin)
  position.value.left = window.innerWidth - (fabWidth + margin)
}

function restorePosition() {
  const saved = localStorage.getItem('sosButtonPosition')
  if (saved) {
    try {
      const pos = JSON.parse(saved)
      position.value.top = clamp(pos.top, margin, window.innerHeight - (btnSize + margin))
      position.value.left = clamp(pos.left, margin, window.innerWidth - (btnSize + margin))
      return
    } catch (err) {
      void err
    }
  }
  placeDefault()
}
function persistPosition() {
  localStorage.setItem('sosButtonPosition', JSON.stringify(position.value))
}

function onPan({ isFirst, isFinal, offset }) {
  if (isFirst) {
    draggingNow = true
    clearTimeout(pressTimer)
    startPos.top = position.value.top
    startPos.left = position.value.left
  }

  const newTop = startPos.top + offset.y
  const newLeft = startPos.left + offset.x
  position.value.top = clamp(newTop, margin, window.innerHeight - (btnSize + margin))
  position.value.left = clamp(newLeft, margin, window.innerWidth - (btnSize + margin))

  if (isFinal) {
    draggingNow = false
    persistPosition()
  }
}

/* ===== Long-press ===== */
let pressTimer = null
const PRESS_MS = 800
function onPressStart() {
  if (draggingNow) return
  clearTimeout(pressTimer)
  pressTimer = setTimeout(() => openConfirm(), PRESS_MS)
}
function onPressEnd() {
  clearTimeout(pressTimer)
}

/* ===== Navegação ===== */
function goContacts() {
  fabOpen.value = false
  router.push('/sos/contacts')
}
function goProfile() {
  fabOpen.value = false
  router.push('/sos/profile')
}
function goHistory() {
  fabOpen.value = false
  router.push('/sos/history')
}

/* ===== Alerta ===== */
async function openConfirm() {
  fabOpen.value = false
  try {
    const res = await SosService.getProfile()
    const prof = res?.data
    if (prof?.defaultMessage) message.value = prof.defaultMessage
  } catch (err) {
    void err
  }
  confirmOpen.value = true
}

function getCurrentPosition(opts = {}) {
  return new Promise((resolve) => {
    if (!('geolocation' in navigator)) return resolve(null)
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        }),
      () => resolve(null),
      Object.assign({ enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }, opts),
    )
  })
}

async function sendAlert() {
  sending.value = true
  try {
    let coords = null
    if (withLocation.value) coords = await getCurrentPosition()

    const payload = {
      message: (message.value || '').trim(),
      latitude: coords?.latitude ?? null,
      longitude: coords?.longitude ?? null,
      accuracyMeters: coords?.accuracy ?? null,
      triggerSource: 'ui',
      confirmedByUser: true,
    }

    const res = await SosService.triggerAlert(payload)
    const sent = res?.data?.sent ?? 0
    const failed = res?.data?.failed ?? 0

    $q.notify({
      color: sent > 0 ? 'positive' : 'warning',
      icon: sent > 0 ? 'check_circle' : 'error',
      timeout: 5000,
      message:
        sent > 0
          ? `Alerta enviado para ${sent} contato(s). ${failed > 0 ? `Falhas: ${failed}.` : ''}`
          : 'Nenhuma entrega concluída. Verifique seus contatos de emergência.',
    })
    confirmOpen.value = false
  } catch (err) {
    void err
    $q.notify({
      color: 'negative',
      icon: 'error',
      timeout: 6000,
      message: 'Não foi possível enviar o alerta. Verifique sua conexão e seus contatos.',
    })
  } finally {
    sending.value = false
  }
}

onMounted(async () => {
  restorePosition()
  try {
    const res = await SosService.getProfile()
    const prof = res?.data
    if (prof?.defaultMessage) message.value = prof.defaultMessage
  } catch (err) {
    void err
  }
})
</script>

<style scoped>
.draggable-fab {
  position: fixed;
  z-index: 1500;
  pointer-events: none;
  touch-action: none;
}

.draggable-fab > * {
  pointer-events: auto;
  cursor: grab;
  user-select: none;
}
.draggable-fab > *:active {
  cursor: grabbing;
}

.sos-fab {
  padding-right: 0;
}
.sos-fab.is-open :deep(.q-fab__actions .q-btn) {
  transform: translateX(-28px);
}

@media (max-width: 480px) {
  .sos-fab.is-open :deep(.q-fab__actions .q-btn) {
    transform: translateX(-32px);
  }
}
</style>
