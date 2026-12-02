import { Injectable } from '@nestjs/common';
import * as CryptoJS from 'crypto-js';

@Injectable()
export class EncryptService {

decryp(data:string, key:string){
    const aux = CryptoJS.AES.decrypt(data, key,{
        mode: CryptoJS.mode.ECB
    });
    return aux.toString(CryptoJS.enc.Utf8);

    }
}
