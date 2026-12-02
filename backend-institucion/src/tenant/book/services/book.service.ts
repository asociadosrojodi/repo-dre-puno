import { Injectable } from '@nestjs/common';
import { BookDto } from '../dto/book.dto';
import { InjectConnection, InjectModel } from '@nestjs/sequelize';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Op, Transaction } from 'sequelize';
import { BookAllResponse } from '../responses/book_all.response';
import { BookOneResponse } from '../responses/book_one.response';
import { BookEntity } from '../entities/book.entity';
import { BookHelper } from '../helpers/book.helper';
import { CategoryHelper } from '../helpers/category.helper';
import { CareerHelper } from '../helpers/career.helper';
import { EditionService } from './edition.service';
import { BookCareerEntity } from '../entities/book_career.entity';
import { CareerEntity } from '../entities/career.entity';
import { ConfigService } from '@nestjs/config';
import { Sequelize } from 'sequelize-typescript';
import { BookQueries } from '../queries/book.queries';

@Injectable()
export class BookService {
  constructor(
    @InjectConnection(ConnectionEnum.TENANT_CONNECTION)
    private readonly sequelize: Sequelize,

    @InjectModel(BookEntity, ConnectionEnum.TENANT_CONNECTION)
    private readonly _bookEntity: typeof BookEntity,
    @InjectModel(BookCareerEntity, ConnectionEnum.TENANT_CONNECTION)
    private _bookCareerEntity: typeof BookCareerEntity,
    @InjectModel(CareerEntity, ConnectionEnum.TENANT_CONNECTION)
    private _careerEntity: typeof CareerEntity,

    private readonly bookHelper: BookHelper,
    private readonly categoryHelper: CategoryHelper,
    private readonly careerHelper: CareerHelper,
    private readonly editionService: EditionService,
    private configService: ConfigService,
  ) {}

  private pageSize = 16;

  async findOne(id: number) {
    const findBook = await this.bookHelper.findOne({
      where: { id },
      include: [
        {
          association: 'book_career',
          include: [{ association: 'career' }],
        },
      ],
    });
    const editions = await this.editionService.findAll({ bookId: id });
    const result: BookOneResponse = {
      id: findBook.id,
      title: findBook.title,
      categoryId: findBook.categoryId,
      isBought: findBook.isBought,
      isPrintable: findBook.isPrintable,
      careers: findBook.book_career.map((i) => ({
        id: i.career.id,
        name: i.career.name,
      })),
      editions,
    };
    return result as BookOneResponse;
  }

  async findAll(page: number, conditions: any) {
    const queryBooks = BookQueries.allBooks(conditions);
    const queryLimitBooks = BookQueries.limit(queryBooks, page);
    const queryCountBooks = BookQueries.count(queryBooks);

    const books: any[] = await this.sequelize.query(queryLimitBooks, { nest: true });
    const [count]: any[] = await this.sequelize.query(queryCountBooks, { nest: true });

    const bookIds = books.map((item) => item.id);
    const queryCareers = BookQueries.allCareers(bookIds);
    const queryEditions = BookQueries.allEditions(bookIds);
    const careers: any[] = bookIds.length
      ? await this.sequelize.query(queryCareers, { nest: true })
      : [];
    const editions: any[] = bookIds.length
      ? await this.sequelize.query(queryEditions, { nest: true })
      : [];

    const editionIds = editions.map((item) => item.id);
    const queryAuthors = BookQueries.allAuthors(editionIds);
    const authors: any[] = editionIds.length
      ? await this.sequelize.query(queryAuthors, { nest: true })
      : [];

    const result: BookAllResponse = {
      page: parseInt(page + ''),
      pageSize: this.pageSize,
      total: count.total,
      books: books.map((book) => ({
        ...book,
        careers: careers.filter((career) => career.bookId === book.id),
        editions: editions
          .filter((edition) => edition.bookId === book.id)
          .map((edition) => ({
            ...edition,
            authors: authors.filter((author) => author.editionId === edition.id),
          })),
      })),
    };

    return result;
  }

  async create(body: BookDto, transaction: Transaction) {
    const { careersId, edition, ...data } = body;
    const { title, categoryId } = data;
    await this.bookHelper.findByTitle(0, title);
    await this.categoryHelper.findOne({
      where: { id: categoryId },
    });
    const newBook = await this._bookEntity.create({ ...data }, { transaction });
    await this.assignCareers(newBook.id, careersId, transaction);
    edition.bookId = newBook.id;
    const newEdition = await this.editionService.create(edition, transaction);
    return {
      book: newBook as BookEntity,
      edition: newEdition,
    };
  }

  async update(id: number, body: BookDto, transaction: Transaction) {
    const { careersId, edition, ...data } = body;
    const { title, categoryId } = data;
    const findBook = await this.bookHelper.findOne({
      where: { id },
    });
    await this.bookHelper.findByTitle(id, title);
    await this.categoryHelper.findOne({
      where: { id: categoryId },
    });
    await findBook.update({ ...data }, { transaction });
    await this.assignCareers(findBook.id, careersId, transaction);
    return findBook as BookEntity;
  }

  async delete(id: number, transaction: Transaction) {
    const findBook = await this.bookHelper.findOne({
      where: { id },
      include: [{ association: 'edition' }],
    });

    // const findBookCareer = await this._bookCareerEntity.count({
    //   where: { bookId: id }
    // });
    // if (findBookCareer) {
    //   throw new Error(`El libro esta asignado a una carrera`);
    // }
    await this._bookCareerEntity.destroy({
      where: { bookId: id },
      transaction,
    });

    await Promise.all(
      findBook.edition.map(async (i) => {
        await this.editionService.delete(i.id, transaction);
      }),
    );

    await findBook.destroy({ transaction });

    return findBook as BookEntity;
  }

  async assignCareers(id: number, careersId: number[], transaction: Transaction) {
    await this.bookHelper.findOne({
      where: { id },
      transaction,
    });

    const findCareers = await this._careerEntity.findAll({
      attributes: ['id'],
      where: { id: { [Op.in]: careersId } },
    });

    const data = findCareers.map((i) => ({
      bookId: id,
      careerId: i.id,
    }));

    await this._bookCareerEntity.destroy({
      where: { bookId: id },
      transaction,
    });

    await this._bookCareerEntity.bulkCreate(data, { transaction });
  }

  async findAllUnassigned(careerId: number, page: number, search: string, categoryId: number) {
    await this.careerHelper.findOne({ where: { id: careerId } });

    const findBooksAssign = await this._bookEntity.findAll({
      attributes: ['id'],
      include: [
        {
          association: 'book_career',
          attributes: [],
          where: { careerId },
        },
      ],
    });

    const booksId: number[] = findBooksAssign.map((i) => i.id);
    const conditions = {
      ids: booksId,
      search,
      categoryId,
    };

    const booksReject = await this.findAll(page, conditions);

    return booksReject as BookAllResponse;
  }

  async changeIsPrintable(bookId: number, transaction: Transaction) {
    const book = await this._bookEntity.findByPk(bookId);
    if (!book) throw new Error(`El libro con id:${bookId} no exite`);

    const isPrintable = book.isPrintable;
    await book.update({ isPrintable: !isPrintable }, { transaction });
  }
}
