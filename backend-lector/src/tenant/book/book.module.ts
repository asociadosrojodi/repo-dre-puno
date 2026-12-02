import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { BookController } from './controllers/book.controller';
import { BookService } from './services/book.service';
import { NestjsFormDataModule } from 'nestjs-form-data';
import { ConnectionEnum } from '@/config/enums//connection.enum';
import { BookEntity } from './entities/book.entity';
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
import { AuthorEditionEntity } from './entities/author_edition.entity';
import { AssessmentEntity } from './entities/assessment.entity';
import { CommentEntity } from './entities/comment.entity';
import { FavoriteEntity } from './entities/favorite.entity';
import { AuthModule } from '../auth/auth.module';
import { BookHelper } from './helpers/book.helper';
import { StudentEntity } from '../auth/entities/student.entity';
import { PersonEntity } from '../shared/entities/person.entity';
import { StudentService } from '../auth/services/student.service';
import { AssessmentController } from './controllers/assessment.controller';
import { AssessmentService } from './services/assessment.service';
import { FavoriteController } from './controllers/favorite.controller';
import { FavoriteService } from './services/favorite.service';
import { CareerService } from './services/career.service';
import { CategoryService } from './services/category.service';
import { CommentController } from './controllers/comment.controller';
import { CommentService } from './services/comment.service';
import { ConfigBookService } from './services/config-book.service';
import { ViewBookmarkEntity } from './entities/view_bookmark.entity';
import { ViewCommentEntity } from './entities/view_comment.entity';
import { ViewCommentController } from './controllers/view_comment.controller';
import { ViewCommentService } from './services/view_comment.service';
import { ViewBookmarkController } from './controllers/view_bookmark.controller';
import { ViewBookmarkService } from './services/view_bookmark.service';
import { LastReadEntity } from './entities/last_read.entity';
import { LastReadController } from './controllers/last_read.controller';
import { LastReadService } from './services/last_read.service';
import { ViewQuoteController } from './controllers/view_quote.controller';
import { ViewQuoteService } from './services/view_quote.service';
import { EditionHelper } from './helpers/edition.helper';
import { VisitedBookController } from './controllers/visited_book.controller';
import { VisitedBookService } from './services/visited_book.service';
import { AsyncContextStorage } from '@/common/utils/async-local-storage';
import { VisitsEntity } from '../auth/entities/visits.entity';
import { SearchController } from './controllers/search.controller';
import { BookContentService } from './services/book-content.service';
import { BookContentEntity } from './entities/book_content.entity';

@Module({
  imports: [
    SequelizeModule.forFeature(
      [
        AssessmentEntity,
        AuthorEditionEntity,
        AuthorEntity,
        BookContentEntity,
        BookCareerEntity,
        BookEntity,
        CareerEntity,
        CategoryEntity,
        CommentEntity,
        DublinCoreEntity,
        EditionEntity,
        FavoriteEntity,
        FileEntity,
        QuoteFormatEntity,
        QuoteEntity,
        StudentEntity,
        PersonEntity,
        ViewBookmarkEntity,
        ViewCommentEntity,
        LastReadEntity,
        VisitsEntity
      ],
      ConnectionEnum.TENANT_CONNECTION,
    ),
    NestjsFormDataModule,
    AuthModule,
  ],
  controllers: [
    AssessmentController,
    BookController,
    CommentController,
    FavoriteController,
    ViewCommentController,
    ViewBookmarkController,
    LastReadController,
    ViewQuoteController,
    VisitedBookController,
    SearchController
  ],
  providers: [
    // Helpers
    BookHelper,
    EditionHelper,

    //Services
    AssessmentService,
    BookService,
    CommentService,
    StorageService,
    StudentService,
    FavoriteService,
    CareerService,
    CategoryService,
    ViewCommentService,
    ViewBookmarkService,
    LastReadService,
    ViewQuoteService,
    VisitedBookService,
    AsyncContextStorage,
    ConfigBookService,
    BookContentService
  ],
  exports: [BookService, BookContentService],
})
export class BookModule {}
