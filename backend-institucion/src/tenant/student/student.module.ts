import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { NestjsFormDataModule } from 'nestjs-form-data';
import { StudentController } from './controllers/student.controller';
import { CareerEntity } from './entities/career.entity';
import { PersonEntity } from './entities/person.entity';
import { StudentEntity } from './entities/student.entity';
import { StudentService } from './services/student.service';
import { VisitsEntity } from './entities/visits.entity';

@Module({
  controllers: [StudentController],
  imports: [
    SequelizeModule.forFeature(
      [PersonEntity, StudentEntity, CareerEntity, VisitsEntity],
      ConnectionEnum.TENANT_CONNECTION,
    ),
    NestjsFormDataModule,
  ],
  providers: [StudentService],
})
export class StudentModule { }
