import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { InstitutionRequest, RequestCoreModel } from '../request.model';

export const Institution = createParamDecorator((data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.institution as InstitutionRequest
  });
  