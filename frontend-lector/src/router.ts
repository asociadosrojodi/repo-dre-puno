import { Router, createRouter, createWebHistory } from 'vue-router'
import store from './common/store'
import { Option } from './common/store/models'
import { Environment } from './common/services/environment'

const routerHistory = createWebHistory()

let router: Router
if (Environment.mobileReaderBuildEnabled) {
  console.log('😗 Building mobile reader router')

  router = createRouter({
    history: routerHistory,
    routes: [
      {
        path: '/',
        name: 'MobileReader',
        component: () => import('./modules/mobile-reader/MobileReader.vue'),
      },
    ],
  })
} else {
  // console.log('😗 Applying normal build')
  router = createRouter({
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
            component: () => import('./modules/book/pages/main/Main.vue'),
          },
          {
            path: 'books/book/:bookId',
            name: 'Book',
            component: () => import('./modules/book/pages/book/Book.vue'),
          },
          {
            path: '/library',
            name: 'Library',
            component: () => import('./modules/library/Main.vue'),
          },
          {
            path: '/mylibrary',
            name: 'MyLibrary',
            component: () => import('./modules/MyLibrary/Main.vue'),
          },
          {
            path: '/reader',
            name: 'BookReader',
            component: () => import('./modules/reader/pages/BookReader.vue'),
          },
          {
            path: '/profile',
            name: 'Profile',
            component: () =>
              import('./modules/settings/profile/ProfileSettings.vue'),
          },
        ],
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
}

const defaultPath = 'Home'

// Temporal
const freePaths = [
  'Home',
  'Messages',
  'Users',
  'ManageUser',
  'Profile',
  'Book',
  'Library',
  'MyLibrary',
]

router.beforeEach((to, _, next) => {
  const redirect = (): { path: string } | { name: string } | null => {
    const loggingIn = to.name === 'Login'
    const loggedIn = store.getters.isLoggedIn as boolean
    const requiresAuth = to.matched.some((record) => record.meta.requiresAuth)

    if (requiresAuth) {
      // If not logged in, redirect to Login
      if (!loggedIn) {
        return { name: 'Login' }
      }

      // If it is going to a common path
      const goingToACommonPath = freePaths.some((path) => path === to.name)
      if (goingToACommonPath) {
        return null
      }

      // If has access to 1 or more paths
      const modules = store.state.modules!
      if (modules.length > 0) {
        const checkAccess = (option: Option): boolean => {
          if (option.nameUrl === to.name) {
            return true
          }
          if (option.options && option.options.length > 0) {
            return option.options.some((v) => checkAccess(v))
          }
          return false
        }
        console.log(modules)
        const hasPathAccess = modules.some((m) =>
          m.options.some((o) => checkAccess(o))
        )

        if (hasPathAccess) {
          return null
        }

        // Redirect to default if not
        if (to.name === defaultPath) {
          return null
        }

        return { name: defaultPath }
      }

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
