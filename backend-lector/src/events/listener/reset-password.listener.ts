import { MailerService } from '@nestjs-modules/mailer';
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { ResetPasswordEvent } from '../events/reset-password.event';

@Injectable()
export class ResetPasswordListener {
  constructor(private readonly mailerService: MailerService) {}

  @OnEvent('reset.password')
  async resetPassword(params: ResetPasswordEvent): Promise<void> {
    console.log('Enviando reset password...');
    await this.mailerService
      .sendMail({
        from: params.from,
        to: params.email,
        subject: 'Change password',
        html: `
          Hola ${params.name}, 
          <p>
            Solicitaste un cambio de contraseña para el correo ${params.email}
          </p> 
          <p>
            <strong>
            Puedes cambiar tu contraseña en el siguiente enlace, <a href="${params.url}" target="_blank">Cambiar contraseña</a>
            </strong>
          </p>
        `,
        context: { params },
      })
      .catch((error) => {
        console.error('ERROR - ', error);
        throw new HttpException(error, HttpStatus.BAD_REQUEST);
      });
  }
}
