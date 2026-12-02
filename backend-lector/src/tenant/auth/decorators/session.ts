import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { JwtPayload } from '../models/JwtPayload.model';

export const Session = createParamDecorator((data: unknown, ctx: ExecutionContext) => {
  const request = ctx.switchToHttp().getRequest();
  return request.user as JwtPayload;
});
