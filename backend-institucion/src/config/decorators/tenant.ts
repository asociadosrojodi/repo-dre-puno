import { createParamDecorator } from '@nestjs/common';
import { Request } from 'express';

export const Tenant = createParamDecorator((data, req: Request): number =>
  Number(req.headers.institutionId),
);
