import { createRouter, createWebHistory } from 'vue-router'
import store from './common/store'
import { Option } from './common/store/models'

const routerHistory = createWebHistory()

const router = createRouter({
  history: routerHistory,
  routes: [
    {
      path: '/',
      name: 'App',
      meta: { requiresAuth: true },
      component: () => import('./modules/app/pages/scaffold/Scaffold.vue'),
      children: [
        {
          path: '/',
          name: 'Home',
          component: () => import('./modules/home/Index.vue'),
        },
        {
          path: '/shortcuts',
          name: 'Shortcuts',
          component: () =>
            import('./modules/Shortcuts/shortcuts.vue'),
        },
        {
          path: '/books',
          name: 'Books',
          component: () => import('./modules/book/pages/main/Main.vue'),
        },
        {
          path: '/careers',
          name: 'Careers',
          component: () => import('./modules/Careers/careers.vue'),
        },
        {
          path: '/careers/books/:careerId',
          name: 'BooksCareers',
          component: () => import('./modules/Careers/books.vue'),
        },
        {
          path: '/categories',
          name: 'Categories',
          component: () => import('./modules/Categories/categories.vue'),
        },
        {
          path: '/students',
          name: 'Students',
          component: () => import('./modules/students/pages/main/Main.vue'),
        },
        {
          path: '/students/:id',
          name: 'ManageStudent',
          component: () => import('./modules/students/pages/ManageUser.vue'),
        },
        {
          path: '/users',
          name: 'Users',
          component: () => import('./modules/users/pages/main/Main.vue'),
        },
        {
          path: '/users/:id',
          name: 'ManageUser',
          component: () => import('./modules/users/pages/ManageUser.vue'),
        },
        {
          path: '/books/editions',
          name: 'BookEditions',
          component: () => import('./modules/book/pages/editions/Editions.vue'),
        },
        {
          path: '/Reports',
          name: 'Reports',
          component: () => import('./modules/reports/newReport/Main.vue'),
        },
        {
          path: '/reports/detail/:key',
          name: 'ReportsDetail',
          component: () =>
            import('./modules/reports/newReport/ReportDetail.vue'),
        },
        {
          path: '/profile',
          name: 'Profile',
          component: () =>
            import('./modules/settings/profile/ProfileSettings.vue'),
        },
        {
          path: '/settings',
          name: 'Settings',
          component: () => import('./modules/settings/main/Main.vue'),
        },
      ],
    },
    {
      path: '/welcome',
      name: 'Landing',
      component: () => import('./modules/landing/Index.vue'),
    },
    {
      path: '/login',
      name: 'Login',
      component: () => import('./modules/auth/Login.vue'),
    },
    {
      path: '/reset-password',
      name: 'ResetPassword',
      component: () => import('./modules/auth/ResetPassword.vue'),
    },
    {
      path: '/change-password',
      name: 'ChangePassword',
      component: () => import('./modules/auth/ChangePassword.vue'),
    },
    {
      path: '/signout',
      name: 'SignOut',
      component: () => import('./modules/auth/SignOut.vue'),
    },
    {
      path: '/:pathMatch(.*)*',
      component: () => import('./modules/app/pages/NotFound.vue'),
    },
  ],
})

const defaultPath = 'Home'

// Temporal
const freePaths = [
  defaultPath,
  'Profile',
  'BooksAdmin',
  'BookEditions',
  'BooksCareers',
  'ReportsDetail',
]

router.beforeEach((to, _, next) => {
  const redirect = (): { path: string } | { name: string } | null => {
    const loggingIn = to.name === 'Login'
    const loggedIn = store.getters.isLoggedIn as boolean
    const requiresAuth = to.matched.some((record) => record.meta.requiresAuth)

    if (requiresAuth) {
      if (!loggedIn) {
        return { name: 'Login' }
      }
      const goingToACommonPath = freePaths.some((path) => path === to.name)
      if (goingToACommonPath) {
        return null
      }

      const modules = store.state.modules!
      if (modules.length > 0) {
        const checkAccess = (option: Option): boolean => {
          if (option.show == false) {
            return false
          }
          if (option.nameUrl === to.name) {
            return true
          }
          if (option.options && option.options.length > 0) {
            return option.options.some((v) => checkAccess(v))
          }
          return false
        }
        const hasPathAccess = modules.some((m) =>
          m.options.some((o) => checkAccess(o))
        )
        if (hasPathAccess) {
          return null
        }
        if (to.name === defaultPath) {
          return null
        }

        return { name: defaultPath }
      }

      setTimeout(() => window.alert('You do not have enought permissions'))

      return { name: 'SignOut' }
    }

    if (loggingIn && loggedIn) {
      return { name: defaultPath }
    }

    return null
  }

  const location = redirect()

  if (location !== null) {
    next(location)
  } else {
    next()
  }
})

export default router
