import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Transaction } from 'sequelize';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { AuthorDto } from '../dto/author.dto';
import { AuthorEntity } from '../entities/author.entity';
import { AuthorHelper } from '../helpers/author.helper';
import { AuthorEditionEntity } from '../entities/author_edition.entity';

@Injectable()
export class AuthorService {
  constructor(
    @InjectModel(AuthorEntity, ConnectionEnum.TENANT_CONNECTION)
    private _authorEntity: typeof AuthorEntity,
    @InjectModel(AuthorEditionEntity, ConnectionEnum.TENANT_CONNECTION)
    private _authorEditionEntity: typeof AuthorEditionEntity,
    private readonly authorHelper: AuthorHelper,
  ) { }

  async getAll() {
    return await this._authorEntity.findAll({
      attributes: ['id', 'name', 'lastname'],
      order: [['name', 'asc']],
    });
  }

  async create(body: AuthorDto, transaction: Transaction) {
    const { name, lastname } = body;
    await this.authorHelper.findByName(0, name, lastname);
    const newAuthor = await this._authorEntity.create(
      { ...body },
      { transaction }
    );
    return newAuthor as AuthorEntity;
  }

  async update(id: number, body: AuthorDto, transaction: Transaction) {
    const { name, lastname } = body;
    const findAuthor = await this.authorHelper.findOne({
      where: { id },
    });
    await this.authorHelper.findByName(id, name, lastname);
    await findAuthor.update(
      { ...body },
      { transaction }
    );
    return findAuthor as AuthorEntity;
  }

  async delete(id: number, transaction: Transaction) {
    const findAuthor = await this.authorHelper.findOne({
      where: { id },
    });
    const findAuthorEdition = await this._authorEditionEntity.count({
      where: { authorId: id }
    });
    if (findAuthorEdition) {
      throw new Error('El autor tiene ediciones asignadas');
    }
    await findAuthor.destroy({ transaction });
    return findAuthor as AuthorEntity;
  }
}
