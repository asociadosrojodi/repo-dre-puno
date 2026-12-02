import {
  Injectable,
  NestMiddleware,
  UseInterceptors,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { AsyncContextStorage } from '../utils/async-local-storage';

@Injectable()
export class AsyncContextInterceptor implements NestInterceptor {
  constructor(private readonly asyncContext: AsyncContextStorage) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return new Observable((observer) => {
      this.asyncContext.run(() => {
        next.handle().subscribe({
          next: (value) => observer.next(value),
          error: (err) => observer.error(err),
          complete: () => observer.complete(),
        });
      });
    });
  }
}

// Decorador personalizado
export function WithAsyncContext(): MethodDecorator {
  return UseInterceptors(AsyncContextInterceptor);
}
