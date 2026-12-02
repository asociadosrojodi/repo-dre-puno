import { SystemConfigurationModel } from '@/modules/settings/models'
import { createStore } from 'vuex'
import cookiesService from '../services/cookies'
import { getStorageUrl } from '../services/environment'
import localStorageService from '../services/local-storage'
import { DomService } from '../ui/services/dom'
import { Book, Module, Role, User } from './models'
import repository from '@/modules/auth/repository'

export default createStore({
  state() {
    return {
      token: cookiesService.get('token'),
      user: localStorageService.getObject<User>('user'),
      modules: localStorageService.getObject<Module[]>('modules'),
      permissions: localStorageService.getObject<any[]>('permissions'),
      roles: localStorageService.getObject<Role[]>('roles'),
      booksList: localStorageService.getObject<Book[]>('booksList'),
      settings:
        localStorageService.getObject<SystemConfigurationModel>('settings'),
      requestSecurePassword: localStorageService.get('requestSecurePassword') === 'true',
    }
  },
  mutations: {
    setToken(state, value: string | null) {
      cookiesService.set('token', value)
      state.token = value
    },
    setUser(state, value: User | null) {
      localStorageService.set('user', value)
      state.user = value
    },
    setModules(state, value: Module[] | null) {
      localStorageService.set('modules', value)
      state.modules = value
    },
    setPermissions(state, value: any[] | null) {
      localStorageService.set('permissions', value)
      state.permissions = value
    },
    setRoles(state, value: Role[] | null) {
      localStorageService.set('roles', value)
      state.roles = value
    },
    setBooks(state, value: Book[] | null) {
      localStorageService.set('books', value)
      state.booksList = value
    },
    setSettings(state, value: SystemConfigurationModel) {
      localStorageService.set('settings', value)
      DomService.updateTabInfo({
        favicon: value.favicon ? getStorageUrl(value.favicon) : null,
        title: value.applicationName,
      })
      state.settings = value
    },
    setRequestSecurePassword(state, value: boolean) {
      localStorageService.set('requestSecurePassword', value.toString())
      state.requestSecurePassword = value
    },
  },
  actions: {
    async fetchSettings({ commit }) {
      const { data } = await repository.getAppName()
      commit('setSettings', data)
    }
  },
  getters: {
    getToken: ({ token }) => token,
    getUser: ({ user }) => user,
    getModules: ({ modules }) => modules,
    getPermissions: ({ permissions }) => permissions,
    getRoles: ({ roles }) => roles,
    isLoggedIn(state) {
      return state.token !== null && state.user !== null
    },
    getBooks: ({ booksList }) => booksList,
    getRequestSecurePassword: ({ requestSecurePassword }) => requestSecurePassword,
  },
})
