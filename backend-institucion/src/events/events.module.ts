import { Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter/dist/event-emitter.module';
import { SendPasswordListener } from './listener/send-password.listener';

@Module({
  imports: [
    EventEmitterModule.forRoot()],
  providers: [
    SendPasswordListener
  ],
})
export class EventsModule { }
