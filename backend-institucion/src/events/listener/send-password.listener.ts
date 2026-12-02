import { MailerService } from '@nestjs-modules/mailer';
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { SendPasswordEvent } from '../events/send-password.event';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class SendPasswordListener {
  constructor(
    private readonly mailerService: MailerService,
    private configService: ConfigService,
  ) {}

  @OnEvent('send.emails')
  async sendEmails(parameters: any) {
    console.log('Enviando emails...');

    const emailFrom = this.configService.get<string>('MAIL_FROM');
    const subdomainLector = this.configService.get<string>('APP_DOMAIN_LECTOR');
    const subdomainRedirect = subdomainLector.replace('subdomain', parameters.subdomain);
    const subdomain = subdomainRedirect.replace('https://', '');

    const from = `bibliotecalatina" <${emailFrom}>`;
    const subject = 'Biblioteca Latina, you are registered ';
    const html = `
          Hola [[name]], Bienvenido a Biblioteca Latina
          <p>
            Te enviamos la credenciales para acceder a tu Biblioteca: <a href="${subdomainRedirect}" target="_blank">${subdomain}</a>
          </p>
          <p>
            <strong>
              <p>
              - Correo: [[email]]
              </p>
              <p>
              - Contraseña: [[password]]
              </p>
            </strong>
          </p>
          <p>
            <strong>
            Te recomendamos cambiar tu contraseña desde tu perfil, puedes hacer esto en cualquier momento.
            </strong>
          </p>
        `;

    for (const email of parameters.emails) {
      let _html = html
        .replace('[[name]]', email.name)
        .replace('[[email]]', email.email)
        .replace('[[password]]', email.password);

      await this.mailerService
        .sendMail({
          from,
          to: email.email,
          subject,
          html: _html,
        })
        .catch((error) => {
          throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
        });
      await new Promise((resolve) => setTimeout(resolve, 1000)); // agregar un retraso de 1 segundo
    }

    console.log('¡Envios finalizados!');
  }

  @OnEvent('send.password')
  async sendPassword(params: SendPasswordEvent) {
    console.log('Enviando email...');

    const subdomainLector = this.configService.get<string>('APP_DOMAIN_LECTOR');
    const subdomainRedirect = subdomainLector.replace('subdomain', params.subdomain);
    const subdomain = subdomainRedirect.replace('https://', '');

    const _params = {
      ...params,
      redirectTo: subdomainRedirect,
      subdomain,
    };

    await this.mailerService
      .sendMail({
        from: params.from,
        to: params.email,
        subject: 'Biblioteca Latina, you are registered ',
        html: `
          Hola ${params.name}, Bienvenido a Biblioteca Latina
          <p>
            Te enviamos la credenciales para acceder a tu Biblioteca: <a href="${subdomainRedirect}" target="_blank">${params.subdomain}</a>
          </p>
          <p>
            <strong>
              <p>
              - Email :  ${params.email}
              </p>
              <p>
              - Contraseña :  ${params.password}
              </p>
            </strong>
          </p>
          <p>
            <strong>
            Te recomendamos cambiar tu contraseña desde tu perfil, puedes hacer esto en cualquier momento.
            </strong>
          </p>
        `,
        context: { params: { ..._params } },
      })
      .catch((error) => {
        throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
      });
  }

  @OnEvent('reset.password')
  async resetPassword(params: {
    from: string;
    email: string;
    name: string;
    url: string;
    subdomain: string;
  }) {
    const subdomainLector = this.configService.get<string>('APP_DOMAIN_INSTITUTION');

    const subdomainRedirect = subdomainLector.replace('subdomain', params.subdomain);
    const subdomain = subdomainRedirect.replace('https://', '');

    const _params = {
      ...params, 
      redirectTo: subdomainRedirect,
      subdomain,
    };
    await this.mailerService
      .sendMail({
        from: params.from,
        to: params.email,
        subject: 'Biblioteca Latina - Cambio de contraseña',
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
        context: { params: { ..._params } },
      })
      .catch((error) => {
        throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
      });
  }
}
