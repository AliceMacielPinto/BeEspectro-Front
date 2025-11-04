<template>
  <q-page padding class="calendar-page flex flex-center">
    <!-- Botão Voltar fixado no topo à esquerda -->
    <q-btn
      flat
      dense
      color="black"
      icon="arrow_back"
      label="Voltar"
      no-caps
      class="back-button"
      @click="$router.push('/home')"
    />

    <!-- Conteúdo central -->
    <div class="content text-center">
      <!-- Título -->
      <div class="q-mt-md">
        <div
          class="text-h4 text-bold text-primary"
          style="font-family: 'Arial Rounded MT Bold', sans-serif"
        >
          BEM-VINDO!
        </div>
        <div
          class="text-subtitle1 text-bold text-grey-8 q-mt-sm"
          style="font-family: 'Arial Rounded MT Bold', sans-serif"
        >
          Posso te ajudar?
        </div>
      </div>

      <!-- Botões -->
      <div class="row q-col-gutter-md q-mt-xl justify-center">
        <div class="col-6">
          <q-card
            class="text-white cursor-pointer flex flex-center q-pa-lg"
            flat
            bordered
            style="
              border-radius: 12px;
              min-height: 120px;
              font-family: 'Arial Rounded MT Bold', sans-serif;
              font-weight: bold;
            "
            :style="{ backgroundColor: 'var(--system-color)' }"
            @click="$router.push('/lembretes')"
          >
            LEMBRETES
          </q-card>
        </div>
        <div class="col-6">
          <q-card
            class="text-white cursor-pointer flex flex-center q-pa-lg"
            flat
            bordered
            style="
              border-radius: 12px;
              min-height: 120px;
              font-family: 'Arial Rounded MT Bold', sans-serif;
              font-weight: bold;
            "
            :style="{ backgroundColor: 'var(--system-color)' }"
            @click="$router.push('/rotinas')"
          >
            ROTINAS
          </q-card>
        </div>

        <div class="col-12">
          <q-card
            class="text-white cursor-pointer flex flex-center q-pa-lg q-mt-md"
            flat
            bordered
            style="
              border-radius: 12px;
              min-height: 120px;
              font-family: 'Arial Rounded MT Bold', sans-serif;
              font-weight: bold;
            "
            :style="{ backgroundColor: 'var(--system-color)' }"
            @click="$router.push('/assistente-virtual')"
          >
            CONVERSA COM A IA
          </q-card>
        </div>
      </div>
    </div>
  </q-page>
</template>

<script>
export default {
  name: 'CalendarHomePage',
}
</script>

<style scoped>
.calendar-page {
  position: relative;
}

.back-button {
  position: absolute;
  top: 10px;
  left: 10px;
}

/* Conteúdo centralizado */
.content {
  width: 100%;
  max-width: 500px;
  margin: 0 auto;
}
</style>
