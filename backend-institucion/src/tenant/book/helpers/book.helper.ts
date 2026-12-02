import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { BookEntity } from '../entities/book.entity';

@Injectable()
export class BookHelper {
  constructor(
    @InjectModel(BookEntity, ConnectionEnum.TENANT_CONNECTION)
    private _bookEntity: typeof BookEntity,
  ) { }

  async findOne(options: {}) {
    const findBook = await this._bookEntity.findOne(options);
    if (!findBook) {
      console.log('__Error__', options)
      throw new Error(`No encontramos el libro`);
    }
    return findBook;
  }

  async findByTitle(id: number, title: string) {
    const findBook = await this._bookEntity.count({
      where: {
        id: { [Op.ne]: id },
        title
      }
    });
    if (findBook) {
      throw new Error(`Ya se encuentra el libro con titulo:${title}`,);
    }
  }
}
