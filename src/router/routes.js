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
      },
      {
        path: '/novoTratamento',
        component: () => import('src/pages/Treatments/NewTreatmentsPage.vue'),
      },
      {
        path: '/tratamento/:id',
        component: () => import('src/pages/Treatments/TreatmentsPage.vue'),
      },
      {
        path: '/editarTratamento/:id',
        component: () => import('src/pages/Treatments/UpdateTreatments.vue'),
      },
      {
        path: '/lembretes',
        component: () => import('src/pages/Reminders/RemindersListPage.vue'),
      },
      {
        path: '/novoLembrete',
        component: () => import('src/pages/Reminders/NewRemindersPage.vue'),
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
