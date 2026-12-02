import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, Transaction } from 'sequelize';
import { CategoryDto } from '../dto/category.dto';
import { BookEntity } from '../entities/book.entity';
import { CategoryEntity } from '../entities/category.entity';
import { CategoryHelper } from '../helpers/category.helper';
import { CategoryAllResponse } from '../responses/category_all.response';
import { CategoryOneResponse } from '../responses/category_one.response';
import { BookService } from './book.service';

@Injectable()
export class CategoryService {
  constructor(
    @InjectModel(CategoryEntity, ConnectionEnum.TENANT_CONNECTION)
    private _categoryEntity: typeof CategoryEntity,
    @InjectModel(BookEntity, ConnectionEnum.TENANT_CONNECTION)
    private _bookEntity: typeof BookEntity,
    private readonly categoryHelper: CategoryHelper,
    private readonly bookService: BookService,
  ) { }

  private pageSize = 10;

  async getAll() {
    return await this._categoryEntity.findAll({
      attributes: ['id', 'name'],
      order: [['name', 'asc']],
    });
  }
  async reportAll() {
    const tenantCategories = await this._categoryEntity.findAll({
      attributes: ['id', 'name'],
      order: [['name', 'asc']],
    });
    tenantCategories.forEach((category, index) => {
      category.dataValues.source = 'tenant';
      category.dataValues.position = index + 1;
    });
    return [...tenantCategories]
  }

  async findAll(page: number, search: string) {
    let condition = {};
    if (search != 'all') {
      condition = { name: { [Op.like]: `%${search}%` } };
    }

    const findCategories = await this._categoryEntity.findAll({
      where: condition,
      order: [['name', 'asc']],
      include: [{ association: 'book' }],
      limit: this.pageSize,
      offset: page * this.pageSize,
    });

    const countCategories = await this._categoryEntity.count({ where: condition });

    const result: CategoryAllResponse = {
      page: parseInt(page + ''),
      pageSize: this.pageSize,
      total: countCategories,
      categories: findCategories.map((i) => ({
        id: i.id,
        name: i.name,
        countBooks: i.book.length,
      })),
    };

    return result as CategoryAllResponse;
  }

  async findOne(id: number, page: number) {
    const findCategory = await this.categoryHelper.findOne({
      where: { id },
      include: [{ association: 'book' }],
    });
    const booksId: number[] = findCategory.book.map((i) => i.id);
    const paginate = await this.bookService.findAll(page, { id: { [Op.in]: booksId } });
    const result: CategoryOneResponse = {
      id: findCategory.id,
      name: findCategory.name,
      paginate,
    };
    return result as CategoryOneResponse;
  }

  async create(body: CategoryDto, transaction: Transaction) {
    const { name } = body;
    if (name.trim() == '') {
      throw new Error(`Nombre de la categoria invalido`);
    }
    await this.categoryHelper.findByName(0, name);
    const newCategory = await this._categoryEntity.create(
      { ...body },
      { transaction }
    );
    return newCategory as CategoryEntity;
  }

  async update(id: number, body: CategoryDto, transaction: Transaction) {
    const { name } = body;
    if (name.trim() == '') {
      throw new Error(`Nombre de la categoria invalido`);
    }
    const findCategory = await this.categoryHelper.findOne({
      where: { id }
    });
    await this.categoryHelper.findByName(id, name);
    await findCategory.update(
      { ...body },
      { transaction }
    );
    return findCategory as CategoryEntity;
  }

  async delete(id: number, transaction: Transaction) {
    const findCategory = await this.categoryHelper.findOne({
      where: { id }
    });
    const findBooks = await this._bookEntity.count({
      where: { categoryId: id }
    });
    if (findBooks) {
      throw new Error('La categoria tiene libros asignados');
    }
    await findCategory.destroy({ transaction });
    return findCategory as CategoryEntity;
  }
}
