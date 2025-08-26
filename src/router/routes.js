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
      },
      {
        path: '/editarPesquisa/:id',
        component: () => import('src/pages/Search/UpdateSearch.vue'),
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
