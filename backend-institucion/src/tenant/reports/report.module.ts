import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize-typescript';
import { ReportController } from './controllers/report.controller';
import { ReportBookService } from './services/report-book.service';
import { BookEntity } from '../book/entities/book.entity';
import { BookCareerEntity } from '../book/entities/book_career.entity';
import { CareerEntity } from '../book/entities/career.entity';
import { EditionEntity } from '../book/entities/edition.entity';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { AuthModule } from '../auth/auth.module';
import { NestjsFormDataModule } from 'nestjs-form-data';

@Module({
  imports: [AuthModule, NestjsFormDataModule],
  controllers: [ReportController],
  providers: [ReportBookService],
})
export class ReportModule {}
