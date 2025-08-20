const routes = [
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    children: [
      { path: '', component: () => import('pages/IndexPage.vue') },
      {
        path: '/home',
        component: () => import('pages/HomePage.vue'),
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
