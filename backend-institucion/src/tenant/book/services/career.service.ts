import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, Transaction } from 'sequelize';
import { CareerDto } from '../dto/career.dto';
import { BookEntity } from '../entities/book.entity';
import { BookCareerEntity } from '../entities/book_career.entity';
import { CareerEntity } from '../entities/career.entity';
import { CareerHelper } from '../helpers/career.helper';
import { CareerOneResponse } from '../responses/career_one.response';
import { CareerAllResponse } from '../responses/career_all.response';
import { BookService } from './book.service';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { BooksIdDto } from '../dto/books_id.dto';

@Injectable()
export class CareerService {
  constructor(
    @InjectModel(CareerEntity, ConnectionEnum.TENANT_CONNECTION)
    private _careerEntity: typeof CareerEntity,
    @InjectModel(BookCareerEntity, ConnectionEnum.TENANT_CONNECTION)
    private _bookCareerEntity: typeof BookCareerEntity,
    @InjectModel(BookEntity, ConnectionEnum.TENANT_CONNECTION)
    private _bookEntity: typeof BookEntity,
    private readonly careerHelper: CareerHelper,
    private readonly bookService: BookService,
  ) { }

  private pageSize = 10;

  async getAll() {
    const find_bc = await this._bookCareerEntity.findAll();
    return await this._careerEntity.findAll({
      attributes: ['id', 'name'],
      where: {
        [Op.or]: [
          { id: { [Op.in]: find_bc.map(i => i.careerId) } },
        ]
      },
      order: [['name', 'asc']],
    });
  }

  async findAll(page: number, search: string) {
    let condition = {};
    if (search != 'all') {
      condition = { name: { [Op.like]: `%${search}%` } };
    }

    const findCareers = await this._careerEntity.findAll({
      where: condition,
      order: [['name', 'asc']],
      include: [{ association: 'book_career' }],
      limit: this.pageSize,
      offset: page * this.pageSize,
    });

    const countCareers = await this._careerEntity.count({ where: condition });

    const result: CareerAllResponse = {
      page: parseInt(page + ''),
      pageSize: this.pageSize,
      total: countCareers,
      careers: findCareers.map((i) => ({
        id: i.id,
        name: i.name,
        visits: i.visits,
        countBooks: i.book_career.length,
      })),
    };

    return result as CareerAllResponse;
  }

  async findOne(id: number, page: number, search: string, categoryId: number) {
    const findCareer = await this.careerHelper.findOne({
      where: { id },
      include: [{ association: 'book_career' }],
    });

    const booksId: number[] = findCareer.book_career.map((i) => i.bookId);

    let searchQuery = {};
    let categoryQuery = {};
    if (search != 'all') {
      searchQuery = { title: { [Op.like]: `%${search}%` } };
    }
    if (categoryId != 0) {
      categoryQuery = { categoryId };
    }
    const condition = {
      id: { [Op.in]: booksId },
      ...searchQuery,
      ...categoryQuery,
    };

    const paginate = await this.bookService.findAll(page, condition);
    const result: CareerOneResponse = {
      id: findCareer.id,
      name: findCareer.name,
      visits: findCareer.visits,
      paginate,
    };
    return result as CareerOneResponse;
  }

  async create(body: CareerDto) {
    const { name } = body;
    if (name.trim() == '') {
      throw new Error(`Nombre de la carrera invalido`);
    }
    await this.careerHelper.findByName(0, name);
    const newCareer = await this._careerEntity.create(
      { ...body }
    );
    return newCareer as CareerEntity;
  }

  async update(id: number, body: CareerDto, transaction: Transaction) {
    const { name } = body;
    if (name.trim() == '') {
      throw new Error(`Nombre de la carrera invalido`);
    }
    const findCareer = await this.careerHelper.findOne({
      where: { id }
    });
    await this.careerHelper.findByName(id, name);
    await findCareer.update(
      { ...body },
      { transaction }
    );
    return findCareer as CareerEntity;
  }

  async delete(id: number, transaction: Transaction) {
    const findCareer = await this.careerHelper.findOne({
      where: { id }
    });

    await this._bookCareerEntity.destroy({
      where: { careerId: id },
      transaction,
    });

    await findCareer.destroy({ transaction });
    return findCareer as CareerEntity;
  }

  async assignBooks(id: number, body: BooksIdDto, transaction: Transaction) {
    const { booksId } = body
    await this.careerHelper.findOne({ where: { id } });

    const findBooks = await this._bookEntity.findAll({
      attributes: ['id'],
      where: { id: { [Op.in]: booksId } },
    });

    const findBooksAssigned = await this._bookCareerEntity.findAll({
      attributes: ['bookId'],
      where: { careerId: id }
    })

    const findBooksAssignedId: number[] = findBooksAssigned.map((i) => i.bookId)
    const filterBooks = findBooks.filter((i) => !findBooksAssignedId.includes(i.id))

    const data = filterBooks.map((i) => ({
      bookId: i.id,
      careerId: id,
    }));

    await this._bookCareerEntity.bulkCreate(data, { transaction });
  }

  async unassignBooks(id: number, body: BooksIdDto, transaction: Transaction) {
    const { booksId } = body
    await this.careerHelper.findOne({ where: { id } });
    await this._bookCareerEntity.destroy({
      where: {
        careerId: id,
        bookId: { [Op.in]: booksId },
      },
      transaction,
    });
  }
}
