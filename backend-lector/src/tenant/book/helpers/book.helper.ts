import { ConnectionEnum } from '@/config/enums/connection.enum';
import { InstitutionRequest } from '@/config/request.model';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { BookEntity } from '../entities/book.entity';
import { FavoriteEntity } from '../entities/favorite.entity';

@Injectable()
export class BookHelper {
  constructor(

    @InjectModel(BookEntity, ConnectionEnum.TENANT_CONNECTION)
    private _bookEntity: typeof BookEntity,
    @InjectModel(FavoriteEntity, ConnectionEnum.TENANT_CONNECTION)
    private readonly _favoriteEntity: typeof FavoriteEntity,

    private readonly configService: ConfigService,
  ) {}

  async getOneCompact(id: number, isAssigned: boolean) {
    let bookEntity = this._bookEntity;

    const findBook = await bookEntity.findOne({
      where: { id },
      include: [
        {
          association: 'edition',
          separate: true,
          order: [['numberEdition', 'desc']],
          limit: 1,
          include: [
            {
              association: 'author_edition',
              separate: true,
              include: [{ association: 'author' }],
            },
            { association: 'dublin_core' },
            { association: 'file' },
          ],
        },
        {
          association: 'book_career',
          include: [{ association: 'career' }],
        },
        { association: 'category' },
      ],
    });

    if (!findBook) {
      console.log('ERROR: FavoriteService => getOne()');
      throw new Error(`No encontramos el libro`);
    }

    const result = {
      id: findBook.id,
      isAssigned,
      title: findBook.title,
      category: findBook.category
        ? {
            id: findBook.category.id,
            name: findBook.category.name,
          }
        : null,
      careers: findBook.book_career.map((i) => ({
        id: i.career.id,
        name: i.career.name,
      })),
      lastEdition: findBook.edition.map((k) => ({
        id: k.id,
        numberEdition: k.numberEdition,
        rating: k.rating,
        description: k.dublin_core?.description ?? null,
        front: k.file?.front ?? null,
        authors: k.author_edition.map((l) => ({
          id: l.author.id,
          name: l.author.name,
          lastname: l.author.lastname,
        })),
      }))[0],
    };

    return result;
  }

  async getOne(id: number, isAssigned: boolean) {
    const dbSource = this.configService.get('DATABASE_SYSTEM');

    let bookEntity = this._bookEntity;
    let filterDbSource = { dbSource: { [Op.ne]: dbSource } };

    const findBook = await bookEntity.findOne({
      where: { id },
      include: [
        {
          association: 'edition',
          separate: true,
          order: [['numberEdition', 'desc']],
          include: [
            {
              association: 'author_edition',
              include: [{ association: 'author' }],
            },
            { association: 'dublin_core' },
            {
              association: 'quote',
              include: [{ association: 'quote_format' }],
            },
            { association: 'file' },
          ],
        },
        {
          association: 'book_career',
          include: [{ association: 'career' }],
        },
        { association: 'category' },
      ],
    });

    if (!findBook) {
      console.log('ERROR: BookHelper => getOne()');
      throw new Error(`No encontramos el libro`);
    }

    const findFavorite = await this._favoriteEntity.findOne({
      where: {
        ...filterDbSource,
        tableSource: 'book',
        idSource: findBook.id,
      },
    });
    let isFavorite: boolean = false;
    if (findFavorite) {
      isFavorite = true;
    }

    const result = {
      id: findBook.id,
      isAssigned,
      isFavorite,
      title: findBook.title,
      category: {
        id: findBook.category.id,
        name: findBook.category.name,
      },
      careers: findBook.book_career.map((i) => ({
        id: i.career.id,
        name: i.career.name,
      })),
      lastEdition: findBook.edition
        .filter((j, index) => index == 0)
        .map((k) => ({
          id: k.id,
          numberEdition: k.numberEdition,
          rating: k.rating,
          isbn: k.isbn,
          editorial: k.editorial,
          numberPages: k.numberPages,
          visits: k.visits,
          authors: k.author_edition.map((l) => ({
            id: l.author.id,
            name: l.author.name,
            lastname: l.author.lastname,
          })),
          dublinCore: k.dublin_core,
          quotes: k.quote.map((m) => ({
            id: m.id,
            format: m.quote_format.format,
            quote: m.quote,
          })),
          file: {
            // id: k.file.id,
            // file: k.file.file,
            // isDownloadable: k.file.isDownloadable,
            front: k.file?.front,
          },
        }))[0],
      oldEditions: findBook.edition
        .filter((n, index) => index > 0)
        .map((o) => ({
          id: o.id,
          title: o.dublin_core?.title ?? null,
          numberEdition: o.numberEdition,
          rating: o.rating,
          isbn: o.isbn,
          language: o.dublin_core?.language ?? null,
        })),
    };

    return result;
  }

  async validate(bookId: number, isAssigned: boolean, institution: InstitutionRequest) {
    let bookEntity = this._bookEntity;
    let dbSource = institution.databaseName;

    const findBook = await bookEntity.findOne({
      where: { id: bookId },
    });
    if (!findBook) {
      console.log('ERROR: BookHelper => validate()');
      throw new Error('No encontramos el libro');
    }

    return { dbSource };
  }
}
