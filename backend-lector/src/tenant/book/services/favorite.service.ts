import { Injectable } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/sequelize';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { BookEntity } from '../entities/book.entity';
import { FavoriteEntity } from '../entities/favorite.entity';
import { Sequelize } from 'sequelize';
import { StudentService } from '@/tenant/auth/services/student.service';
import { FavoriteDto } from '../dto/favorite.dto';
import { InstitutionRequest } from '@/config/request.model';
import { BookService } from './book.service';
import { BookQuery } from '../queries/book.query';

@Injectable()
export class FavoriteService {
  constructor(
    @InjectConnection(ConnectionEnum.TENANT_CONNECTION)
    private readonly sequelize: Sequelize,
    @InjectModel(BookEntity, ConnectionEnum.TENANT_CONNECTION)
    private readonly _bookEntity: typeof BookEntity,

    @InjectModel(FavoriteEntity, ConnectionEnum.TENANT_CONNECTION)
    private readonly _favoriteEntity: typeof FavoriteEntity,

    private readonly studentService: StudentService,
    private readonly bookService: BookService,
  ) {}

  private pageSize = 16;

  async findTop(currentUserId: number) {
    await this.studentService.findOne({
      where: { id: currentUserId },
    });

    const findFavorites = await this._favoriteEntity.findAll({
      where: { studentId: currentUserId },
      order: [['createdAt', 'desc']],
    });

    const result = [];
    for (const favorite of findFavorites) {
      if (result.length == 5) break;
      const book = await this.findBook(favorite.idSource, false);
      if (book != null) result.push(book);
    }

    return result;
  }

  async findBook(bookId: number, isAssigned: boolean) {
    let _bookEntity = this._bookEntity;

    const findBook = await _bookEntity.findOne({
      where: { id: bookId },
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

    const result =
      findBook != null
        ? {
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
          }
        : null;

    return result;
  }

  async findAll(currentUserId: number, page: number) {
    await this.studentService.findOne({
      where: { id: currentUserId },
    });

    const findFavorites = await this._favoriteEntity.findAll({
      where: { studentId: currentUserId },
      order: [['createdAt', 'desc']],
    });
    const bookIds: number[] = [...new Set(findFavorites.map((i) => i.idSource))];

    const querySelectBooks = BookQuery.selectBooksByFavorite(
      this.sequelize.getDatabaseName(),
      bookIds
    );
    const query = BookQuery.limit(querySelectBooks, page);
    const queryCount = BookQuery.count(querySelectBooks);

    const count = await this.sequelize.query(queryCount, { nest: true });
    const total: number = count[0]['total'];

    const selectBooks = await this.sequelize.query(query, { nest: true });
    const books = await this.bookService.getDataBooks(selectBooks);

    const result = {
      page,
      pageSize: this.pageSize,
      total,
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

  async set(currentUserId: number, body: FavoriteDto, institution: InstitutionRequest) {
    const { dbSource } = await this.generate(currentUserId, body, institution);

    const findFavorite = await this._favoriteEntity.count({
      where: {
        studentId: currentUserId,
        dbSource,
        tableSource: 'book',
        idSource: body.bookId,
      },
    });
    if (findFavorite) {
      console.log('ERROR: FavoriteService => set()');
      throw new Error('Ya tienes este libro como favorito');
    }

    await this._favoriteEntity.create({
      studentId: currentUserId,
      dbSource,
      tableSource: 'book',
      idSource: body.bookId,
    });
  }

  async remove(currentUserId: number, body: FavoriteDto, institution: InstitutionRequest) {
    const { dbSource } = await this.generate(currentUserId, body, institution);

    await this._favoriteEntity.destroy({
      where: {
        studentId: currentUserId,
        dbSource,
        tableSource: 'book',
        idSource: body.bookId,
      },
    });
  }

  async generate(currentUserId: number, body: FavoriteDto, institution: InstitutionRequest) {
    const { bookId, isAssigned } = body;

    await this.studentService.findOne({
      where: { id: currentUserId },
    });

    let bookEntity = this._bookEntity;
    let dbSource = institution.databaseName;

    const findBook = await bookEntity.findOne({
      where: { id: bookId },
    });
    if (!findBook) {
      console.log('ERROR: FavoriteService => generate()');
      throw new Error('No encontramos el libro');
    }

    return { dbSource };
  }
}
