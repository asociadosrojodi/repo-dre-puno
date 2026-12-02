import { HttpService } from '@nestjs/axios';
import { Injectable, BadRequestException } from '@nestjs/common';
import { EncryptService } from './encrypt.service';
import { catchError, firstValueFrom } from 'rxjs';
import { ConfigService } from '@nestjs/config';
import { SettingsService } from '../../settings/services/settings.service';
import { AxiosError } from 'axios'
import { InstitutionRequest } from '@/config/request.model';

@Injectable()
export class PdfViewerService {
  constructor(
    private readonly encryptService: EncryptService,
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
    private readonly settingsService: SettingsService,
  ) { }

  async readFile(jwtToken: string, encryptedObject: string, institution: InstitutionRequest) {

    const _jwtToken = jwtToken.replace('Bearer', '').trim();

    const decryp = this.encryptService.decryp(encryptedObject, _jwtToken)

    const object: {
      editionId: number,
      isAssigned: boolean,
    } = JSON.parse(decryp)

    if (!object)
      throw new BadRequestException('Error in decryp')

    let domainUrl = this.configService.get<string>('APP_SERVER_INSTITUTION');
    let origin = {
      Origin: institution.origin
    }

    const httpUrl = `${domainUrl}/api/reader/book/${object.editionId}`

    const tokenReaderBook = await this.settingsService.getTokenReaderBook();

    if (!tokenReaderBook)
      throw new BadRequestException('Debe establecer el token de consulta.')

    const headers = {
      Authorization: tokenReaderBook.value,
      ...origin
    };

    const { data } = await firstValueFrom(
      this.httpService.get<{
        base64: string,
        publicKey: string,
        title: string
      }>(httpUrl, {
        headers: headers,
      }).pipe(
        catchError((error: AxiosError) => {
          throw new BadRequestException(error.message)
        }),
      ),
    );

    return data
  }
}
