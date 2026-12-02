import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { BookController } from './controllers/book.controller';
import { BookService } from './services/book.service';
import { NestjsFormDataModule } from 'nestjs-form-data';
import { ConnectionEnum } from '@/config/enums//connection.enum';
import { BookEntity } from './entities/book.entity';
import { AuthorHelper } from './helpers/author.helper';
import { BookHelper } from './helpers/book.helper';
import { CareerHelper } from './helpers/career.helper';
import { DublinCoreHelper } from './helpers/dublin_core.helper';
import { CategoryHelper } from './helpers/category.helper';
import { EditionHelper } from './helpers/edition.helper';
import { FileHelper } from './helpers/file.helper';
import { QuoteFormatHelper } from './helpers/quote_format.helper';
import { QuoteHelper } from './helpers/quote.helper';
import { AuthorService } from './services/author.service';
import { CareerService } from './services/career.service';
import { CategoryService } from './services/category.service';
import { DublinCoreService } from './services/dublin_core.service';
import { EditionService } from './services/edition.service';
import { FileService } from './services/file.service';
import { QuoteService } from './services/quote.service';
import { QuoteFormatService } from './services/quote_format.service';
import { AuthorEntity } from './entities/author.entity';
import { BookCareerEntity } from './entities/book_career.entity';
import { CareerEntity } from './entities/career.entity';
import { CategoryEntity } from './entities/category.entity';
import { DublinCoreEntity } from './entities/dublin_core.entity';
import { EditionEntity } from './entities/edition.entity';
import { FileEntity } from './entities/file.entity';
import { QuoteFormatEntity } from './entities/quote_format.entity';
import { QuoteEntity } from './entities/quote.entity';
import { StorageService } from '@/common/services/storage.service';
import { AuthorController } from './controllers/author.controller';
import { CareerController } from './controllers/career.controller';
import { CategoryController } from './controllers/category.controller';
import { DublinCoreController } from './controllers/dublin_core.controller';
import { EditionController } from './controllers/edition.controller';
import { FileController } from './controllers/file.controller';
import { QuoteFormatController } from './controllers/quote_format.controller';
import { QuoteController } from './controllers/quote.controller';
import { AuthorEditionEntity } from './entities/author_edition.entity';
import { EncryptService } from '../shared/services/encrypt.service';
import { BookContentEntity } from './entities/book_content.entity';

@Module({
  imports: [
    SequelizeModule.forFeature(
      [
        AuthorEditionEntity,
        AuthorEntity,
        BookCareerEntity,
        BookEntity,
        CareerEntity,
        CategoryEntity,
        DublinCoreEntity,
        EditionEntity,
        FileEntity,
        QuoteFormatEntity,
        QuoteEntity,
        BookContentEntity,
      ],
      ConnectionEnum.TENANT_CONNECTION,
    ),
    NestjsFormDataModule,
  ],
  controllers: [
    AuthorController,
    BookController,
    CareerController,
    CategoryController,
    DublinCoreController,
    EditionController,
    FileController,
    QuoteFormatController,
    QuoteController,
  ],
  providers: [
    // Helpers
    AuthorHelper,
    BookHelper,
    CareerHelper,
    CategoryHelper,
    DublinCoreHelper,
    EditionHelper,
    FileHelper,
    QuoteFormatHelper,
    QuoteHelper,

    //Services
    AuthorService,
    BookService,
    CareerService,
    CategoryService,
    DublinCoreService,
    EditionService,
    FileService,
    QuoteService,
    QuoteFormatService,
    StorageService,
    EncryptService
  ],
})
export class BookModule { }
