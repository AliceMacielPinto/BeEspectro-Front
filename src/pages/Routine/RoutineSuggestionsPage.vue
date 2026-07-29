<template>
  <q-page padding>
    <!-- Topo: Voltar + Botões de Ação -->
    <div class="row items-center justify-between q-mb-md">
      <!-- Botão Voltar -->
      <q-btn
        flat
        dense
        round
        color="black"
        icon="arrow_back"
        @click="$router.push('/assistente')"
      />

      <!-- Ações: Minhas Rotinas e Nova Rotina -->
      <div>
        <q-btn
          label="Minhas Rotinas"
          :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
          class="q-mr-sm text-white"
          @click="$router.push('/rotinas/lista')"
        />
        <q-btn
          label="Nova Rotina"
          :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
          class="text-white"
          @click="$router.push('/novaRotina')"
        />
      </div>
    </div>

    <!-- Título -->
    <h5 class="text-primary text-bold q-mb-md">Sugestões de Rotinas</h5>

    <!-- Grid de Opções -->
    <div class="row q-col-gutter-md">
      <!-- Autocuidado -->
      <div class="col-12 col-md-6">
        <q-card
          class="text-white cursor-pointer q-pa-xl flex flex-center"
          :style="{ backgroundColor: 'var(--system-color)' }"
          @click="$router.push('/rotinas/sugestao/autocuidado')"
        >
          <q-icon name="self_improvement" size="64px" class="q-mr-md" />
          <div class="text-h5">Autocuidado</div>
        </q-card>
      </div>

      <!-- Atividades Calmas -->
      <div class="col-12 col-md-6">
        <q-card
          class="text-white cursor-pointer q-pa-xl flex flex-center"
          :style="{ backgroundColor: 'var(--system-color)' }"
          @click="$router.push('/rotinas/sugestao/calmas')"
        >
          <q-icon name="spa" size="64px" class="q-mr-md" />
          <div class="text-h5">Atividades Calmas</div>
        </q-card>
      </div>

      <!-- Socialização -->
      <div class="col-12 col-md-6">
        <q-card
          class="text-white cursor-pointer q-pa-xl flex flex-center"
          :style="{ backgroundColor: 'var(--system-color)' }"
          @click="$router.push('/rotinas/sugestao/socializacao')"
        >
          <q-icon name="groups" size="64px" class="q-mr-md" />
          <div class="text-h5">Socialização</div>
        </q-card>
      </div>

      <!-- Atividades Físicas -->
      <div class="col-12 col-md-6">
        <q-card
          class="text-white cursor-pointer q-pa-xl flex flex-center"
          :style="{ backgroundColor: 'var(--system-color)' }"
          @click="$router.push('/rotinas/sugestao/fisicas')"
        >
          <q-icon name="fitness_center" size="64px" class="q-mr-md" />
          <div class="text-h5">Atividades Físicas</div>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script>
export default {
  name: 'RoutineSuggestionsPage',
}
</script>
