import * as CryptoJS from 'crypto-js'
import CryptoService from '@/common/services/crypto';
import store from '@/common/store';

export const getEncryptedDataBook = (token: string) => {
  const jsonData = CryptoService.decrypt(
    CryptoJS.enc.Base64.parse(token),
    store.state.token!
  ).toString(CryptoJS.enc.Utf8)
  const data: {
    editionId: number
    isAssigned: boolean
    uuid: string
  } = JSON.parse(jsonData)

  return data
} 