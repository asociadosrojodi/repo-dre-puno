import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { ReaderService } from '../services/reader.service';

@Injectable()
export class ReaderBookGuard implements CanActivate {
  constructor(private readonly readerService: ReaderService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    const token = request.headers['authorization'];

    const _jwtToken = token.replace('Bearer', '').trim();

    return await this.readerService.validateRequest(_jwtToken);
  }
}
