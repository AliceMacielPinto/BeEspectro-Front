const routes = [
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    children: [
      //  { path: '', component: () => import('pages/IndexPage.vue') },
      { path: '', redirect: '/login' },
      {
        path: '/home',
        component: () => import('pages/HomePage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/cadastro',
        component: () => import('pages/CadastroPage.vue'),
      },
      {
        path: '/login',
        component: () => import('pages/LoginPage.vue'),
      },
      {
        path: '/forgotPassword',
        component: () => import('pages/ForgotPasswordPage.vue'),
      },
      {
        path: '/verifyCode',
        component: () => import('pages/VerifyCode.vue'),
      },
      {
        path: '/meuPerfil',
        component: () => import('pages/MeuPerfilPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/dados',
        component: () => import('pages/MeusDadosPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/meuCirculo',
        component: () => import('pages/MeuCirculoPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/blog',
        component: () => import('pages/BlogPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/pesquisas',
        component: () => import('src/pages/Search/SearchListPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/novaPesquisa',
        component: () => import('src/pages/Search/NewSearchPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/pesquisa/:id',
        component: () => import('src/pages/Search/SearchPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/editarPesquisa/:id',
        component: () => import('src/pages/Search/UpdateSearch.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/meuPerfil',
        component: () => import('pages/MeuPerfilPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/dados',
        component: () => import('pages/MeusDadosPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/meuCirculo',
        component: () => import('pages/MeuCirculoPage.vue'),
        meta: { requiresAuth: true },
      },

      {
        path: '/2fa',
        component: () => import('src/pages/TwoFactorAuth.vue'),
      },
      {
        path: '/eventos',
        component: () => import('src/pages/Events/EventsListPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/novoEvento',
        component: () => import('src/pages/Events/NewEventPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/evento/:id',
        component: () => import('src/pages/Events/EventPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/editarEvento/:id',
        component: () => import('src/pages/Events/UpdateEvent.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/informativos',
        component: () => import('src/pages/Informative/InformativeListPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/novoInformativo',
        component: () => import('src/pages/Informative/NewInformativePage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/informativo/:id',
        component: () => import('src/pages/Informative/InformativePage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/editarInformativo/:id',
        component: () => import('src/pages/Informative/UpdateInformative.vue'),
        meta: { requiresAuth: true },
      },
      // Notícias (usuário)
      {
        path: '/noticias',
        component: () => import('pages/Notices/NoticiasPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/noticias/nova',
        component: () => import('pages/Notices/NoticiasForm.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/noticias/editar/:id',
        component: () => import('pages/Notices/NoticiasForm.vue'),
        meta: { requiresAuth: true },
      },

      // Moderação de notícias (admin)
      {
        path: '/noticias/moderar',
        component: () => import('pages/Notices/NoticiasModeracao.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/tratamentos',
        component: () => import('src/pages/Treatments/TreatmentsListPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/novoTratamento',
        component: () => import('src/pages/Treatments/NewTreatmentsPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/tratamento/:id',
        component: () => import('src/pages/Treatments/TreatmentsPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/editarTratamento/:id',
        component: () => import('src/pages/Treatments/UpdateTreatments.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/calendario',
        component: () => import('pages/Calendar/CalendarPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/eventoCalendario',
        component: () => import('../components/EventCalendarPage.vue'),
        meta: { requiresAuth: true },
      },
      // IA (boas-vindas)
      {
        path: '/assistente',
        component: () => import('src/pages/IA/IAHomePage.vue'),
        meta: { requiresAuth: true },
      },
      // Rotinas
      {
        path: '/rotinas',
        component: () => import('src/pages/Routine/RoutineSuggestionsPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/rotinas/lista',
        component: () => import('src/pages/Routine/RoutinesListPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/novaRotina',
        component: () => import('src/pages/Routine/NewRoutinePage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/rotina/:id',
        component: () => import('src/pages/Routine/RoutinesPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/editarRotina/:id',
        component: () => import('src/pages/Routine/UpdateRoutine.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/rotinas/sugestao/:categoria',
        component: () => import('src/pages/Routine/RoutineSuggestionDetail.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/lembretes',
        component: () => import('src/pages/Reminders/RemindersListPage.vue'),
      },
      {
        path: '/novoLembrete',
        component: () => import('src/pages/Reminders/NewRemindersPage.vue'),
      },
      {
        path: '/agendarConsulta',
        component: () => import('src/pages/Schendule/ScheduleAppointmentHome.vue'),
      },
      {
        path: '/consulta/:especialidade',
        component: () => import('src/pages/Schendule/ScheduleDoctors.vue'),
        props: (route) => ({ especialidade: route.params.especialidade }),
      },
      {
        path: '/agendar/:emailMedico',
        component: () => import('src/pages/Schendule/ScheduleAppointmentFinal.vue'),
        props: (route) => ({ emailMedico: route.params.emailMedico }),
      },
      {
        path: '/solicitarCadastro',
        component: () => import('src/pages/Doctors/NewDoctorPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/professionals',
        component: () => import('pages/ReviewsProfessional/ProfissionaisPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/professionals/:specialty',
        component: () => import('pages/ReviewsProfessional/ProfessionalsBySpecialty.vue'),
        meta: { requiresAuth: true },
      },
    ],
  },

  // Always leave this as last one,
  // but you can also remove it
  {
    path: '/:catchAll(.*)*',
    component: () => import('pages/ErrorNotFound.vue'),
  },
]

export default routes
