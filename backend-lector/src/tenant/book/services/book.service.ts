import { Injectable } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/sequelize';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { BookEntity } from '../entities/book.entity';
import { ConfigService } from '@nestjs/config';
import { Op, Sequelize } from 'sequelize';
import { FavoriteEntity } from '../entities/favorite.entity';
import { InstitutionRequest } from '@/config/request.model';

@Injectable()
export class BookService {
  constructor(
    @InjectConnection(ConnectionEnum.TENANT_CONNECTION)
    private readonly sequelize: Sequelize,
    @InjectModel(BookEntity, ConnectionEnum.TENANT_CONNECTION)
    private readonly _bookEntity: typeof BookEntity,
    @InjectModel(FavoriteEntity, ConnectionEnum.TENANT_CONNECTION)
    private readonly _favoriteEntity: typeof FavoriteEntity,

    private readonly configService: ConfigService,
  ) { }

  private pageSize = 20;
  private link_whatsapp = 'https://api.whatsapp.com/send/?text=';
  private link_twitter = 'https://twitter.com/intent/tweet?url=';
  private link_facebook = 'https://www.facebook.com/dialog/share?app_id=87741124305&href=';
  private dbTenant = this.sequelize.getDatabaseName();

  async findOne(
    id: number,
    isAssigned: string,
    currentUserId: number,
    institution: InstitutionRequest,
  ) {
    return await this.getOne(id, false, currentUserId, institution);
  }

  async getOne(
    id: number,
    isAssigned: boolean,
    currentUserId: number,
    institution: InstitutionRequest,
  ) {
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
      console.log('ERROR: BookService => getOne()');
      throw new Error(`No encontramos el libro`);
    }

    const findFavorite = await this._favoriteEntity.count({
      where: {
        studentId: currentUserId,
        // ...filterDbSource,
        tableSource: 'book',
        idSource: findBook.id,
      },
    });
    const isFavorite: boolean = findFavorite != 0 ? true : false;

    const result = {
      id: findBook.id,
      isAssigned,
      isFavorite,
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
          social_networks: {
            whatsapp: `${this.link_whatsapp}${process.env['APP_SERVER_LECTOR']}/api/book_metadata/${findBook.id}/${institution.id}?isAssigned=${isAssigned}`,
            twitter: `${this.link_twitter}${process.env['APP_SERVER_LECTOR']}/api/book_metadata/${findBook.id}/${institution.id}?isAssigned=${isAssigned}`,
            facebook: `${this.link_facebook}${process.env['APP_SERVER_LECTOR']}/api/book_metadata/${findBook.id}/${institution.id}?isAssigned=${isAssigned}`,
          },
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
          front: k.file?.front,
          uuid: k.file?.file,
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

  async findAll(parameters: findAll) {
    const { page, search, categoryId, isAssigned, careerId, topRating,institutionId } = parameters;

    const orderString = `
    ORDER BY
      ${topRating ? 'rating DESC,' : ''}
      title ASC
    `;
    const query = `
        SELECT DISTINCT tb.id, tb.categoryId, TRIM(tb.title) AS title, 0 AS isAssigned, '${
          this.dbTenant
        }' AS dbSource, te.rating
        FROM ${this.dbTenant}.book AS tb
        INNER JOIN ${this.dbTenant}.book_career AS tbc ON tbc.bookId = tb.id
        INNER JOIN ${this.dbTenant}.edition AS te ON tb.id = te.bookId AND te.deletedAt IS NULL
        INNER JOIN (
            SELECT bookId, MAX(numberEdition) AS maxEdition
            FROM ${this.dbTenant}.edition
            GROUP BY bookId
        ) AS tle ON te.bookId = tle.bookId AND te.numberEdition = tle.maxEdition
        INNER JOIN ${this.dbTenant}.author_edition AS tae ON te.id = tae.editionId
        INNER JOIN ${this.dbTenant}.author AS ta ON tae.authorId = ta.id AND ta.deletedAt IS NULL
        WHERE 
          tb.deletedAt IS NULL
          ${
            search
              ? `AND (
                tb.title LIKE '%${search}%'
                OR te.isbn LIKE '%${search}%'
                OR ta.name LIKE '%${search}%'
                OR ta.lastname LIKE '%${search}%'
              )`
              : ''
          }
          ${categoryId ? `AND tb.categoryId = ${!isAssigned ? categoryId : 0}` : ''}
          ${careerId ? `AND tbc.careerId = ${careerId}` : ''}
        ${orderString}
        `;

    const count = await this.sequelize.query(`SELECT COUNT(*) AS total FROM (${query}) results`, {
      nest: true,
    });
    const total: number = count[0]['total'];
    var finalPageSize = this.pageSize;
    if(parameters.isListView){
      finalPageSize = 51;
    }

    const select = await this.sequelize.query(
      `${query} LIMIT ${finalPageSize} OFFSET ${page * finalPageSize}`,
      { nest: true },
    );
    const books = await this.getDataBooks(select);

    const result = {
      page,
      pageSize: finalPageSize,
      total: total - (select.length - books.length),
      books,
    };

    return result;
  }

  async getAll(filters: {}, isAssigned: boolean, paginated: {}) {
    let bookEntity = this._bookEntity;

    const findBooks = await bookEntity.findAll({
      where: filters,
      order: [['title', 'asc']],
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
      ...paginated,
    });

    const countBooks = await bookEntity.count({ where: filters });

    console.log({ findBooks });

    const result = findBooks.map((i) => ({
      id: i.id,
      isAssigned,
      title: i.title,
      category: {
        id: i.category.id,
        name: i.category.name,
      },
      careers: i.book_career.map((j) => ({
        id: j.career.id,
        name: j.career.name,
      })),
      lastEdition: i.edition.map((k) => ({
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
    }));

    return { result, countBooks };
  }

  async getDataBooks(selectBooks: any[]) {
    const books = [];

    const entity = this._bookEntity;

    for (const book of selectBooks) {

      const _book = (
        await entity.findByPk(book['id'], {
          attributes: ['id', 'title'],
          include: [
            {
              required: true,
              duplicating: false,
              association: 'category',
              attributes: ['id', 'name'],
            },
            {
              required: true,
              duplicating: false,
              association: 'careers',
              attributes: ['id', 'name'],
            },
            {
              required: true,
              duplicating: false,
              association: 'edition',
              attributes: ['id', 'numberEdition', 'rating','isbn'],
              include: [
                {
                  required: true,
                  duplicating: false,
                  association: 'dublin_core',
                  attributes: ['id', 'description'],
                },
                {
                  required: true,
                  duplicating: false,
                  association: 'authors',
                  attributes: ['id', 'name', 'lastname'],
                },
                {
                  required: true,
                  duplicating: false,
                  association: 'file',
                  attributes: ['id', 'front'],
                },
              ],
            },
          ],
          order: [['edition', 'numberEdition', 'DESC']],
        })
      )?.toJSON();

      if (!_book) continue;

      const add = {
        id: _book.id,
        isAssigned: book['isAssigned'],
        title: book.title,
        category: _book.category,
        careers: _book.careers.map((c) => ({
          id: c.id,
          name: c.name,
        })),
        lastEdition: {
          id: _book.edition[0].id,
          numberEdition: _book.edition[0].numberEdition,
          isbn: _book.edition[0].isbn,
          rating: _book.edition[0].rating,
          description: _book.edition[0].dublin_core.description,
          front: _book.edition[0].file.front,
          authors: _book.edition[0].authors.map((a) => ({
            id: a.id,
            name: a.name,
            lastname: a.lastname,
          })),
        },
      };

      books.push(add);
    }

    return books;
  }
}

export interface findAll {
  page: number;
  search?: string | null;
  categoryId?: number | null;
  isAssigned?: boolean | null;
  careerId?: number | null;
  topRating: boolean;
  institutionId: number;
  isListView: boolean;
}
