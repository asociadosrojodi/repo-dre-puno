import { createStore } from 'vuex'
import cookiesService from '../services/cookies'
import localStorageService from '../services/local-storage'
import { Book, Module, ReaderModeTypeEnum, Role, User } from './models'
export default createStore({
  state() {
    return {
      token: cookiesService.get('token'),
      adminToken: cookiesService.get('adminToken'),
      user: localStorageService.getObject<User>('user'),
      modules: localStorageService.getObject<Module[]>('modules'),
      permissions: localStorageService.getObject<any[]>('permissions'),
      roles: localStorageService.getObject<Role[]>('roles'),
      booksList: localStorageService.getObject<Book[]>('booksList'),
      settings: localStorageService.getObject<any>('settings'),
      institution: localStorageService.getObject<any>('institution'),
      modeReadBook: ReaderModeTypeEnum.light
    }
  },
  mutations: {
    setToken(state, value: string | null) {
      cookiesService.set('token', value)
      state.token = value
    },
    setAdminToken(state, value: string | null) {
      cookiesService.set('adminToken', value)
      state.adminToken = value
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
    setSettings(state, value: any) {
      localStorageService.set('settings', value)
      // DomService.updateTabInfo({
      //   favicon: value.favicon ? getStorageUrl(value.favicon) : null,
      //   title: value.applicationName,
      // })
      state.settings = value
    },
    setInstitution(state, value: any) {
      localStorageService.set('institution', value)
      state.institution = value
    },
    setModeReadBook(state, value: ReaderModeTypeEnum) {
      state.modeReadBook = value
    },
  },
  actions: {},
  getters: {
    getToken: ({ token }) => token,
    getAdminToken: ({ adminToken }) => adminToken,
    getUser: ({ user }) => user,
    getSettings: ({ settings }) => settings,
    getModules: ({ modules }) => modules,
    getPermissions: ({ permissions }) => permissions,
    getRoles: ({ roles }) => roles,
    isLoggedIn(state) {
      return state.token !== null && state.user !== null
    },
    getBooks: ({ booksList }) => booksList,
    getInstitution: ({ institution }) => institution,
    getModeReadBook: ({ modeReadBook }) => modeReadBook,
  },
})
