import { Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter/dist/event-emitter.module';
import { ResetPasswordListener } from './listener/reset-password.listener';

@Module({
  imports: [
    EventEmitterModule.forRoot()
],
  providers: [ResetPasswordListener],
})
export class EventsModule {}
