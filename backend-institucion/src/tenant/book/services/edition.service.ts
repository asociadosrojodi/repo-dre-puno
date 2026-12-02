import { StorageService } from '@/common/services/storage.service';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, Transaction } from 'sequelize';
import { EditionDto } from '../dto/edition.dto';
import { AuthorEntity } from '../entities/author.entity';
import { AuthorEditionEntity } from '../entities/author_edition.entity';
import { BookCareerEntity } from '../entities/book_career.entity';
import { EditionEntity } from '../entities/edition.entity';
import { BookHelper } from '../helpers/book.helper';
import { EditionHelper } from '../helpers/edition.helper';
import { EditionResponse } from '../responses/edition.response';
import { FileService } from './file.service';
import { Response as rsp } from 'express';

@Injectable()
export class EditionService {
  constructor(
    @InjectModel(EditionEntity, ConnectionEnum.TENANT_CONNECTION)
    private _editionEntity: typeof EditionEntity,
    @InjectModel(BookCareerEntity, ConnectionEnum.TENANT_CONNECTION)
    private _bookCareerEntity: typeof BookCareerEntity,
    @InjectModel(AuthorEntity, ConnectionEnum.TENANT_CONNECTION)
    private _authorEntity: typeof AuthorEntity,
    @InjectModel(AuthorEditionEntity, ConnectionEnum.TENANT_CONNECTION)
    private _authorEditionEntity: typeof AuthorEditionEntity,
    private readonly editionHelper: EditionHelper,
    private readonly bookHelper: BookHelper,
    private readonly fileService: FileService,
    private readonly storageService: StorageService,
  ) {}

  async findAll(condition?: {}) {
    const findEditions = await this._editionEntity.findAll({
      where: condition,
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
    });
    const editions = findEditions.map((i) => ({
      id: i.id,
      bookId: i.bookId,
      numberEdition: i.numberEdition,
      isbn: i.isbn,
      editorial: i.editorial,
      numberPages: i.numberPages,
      visits: i.visits,
      authors: i.author_edition.map((j) => ({
        id: j.author.id,
        name: j.author.name,
        lastname: j.author.lastname,
      })),
      dublinCore: i.dublin_core,
      quotes: i.quote.map((k) => ({
        id: k.id,
        quote: k.quote,
        formatId: k.quote_format.id,
        format: k.quote_format.format,
      })),
      file: i.file,
    }));
    return editions;
  }

  async findOne(id: number): Promise<EditionResponse> {
    const findEdition = await this.editionHelper.findOne({
      where: { id },
      include: { all: true, nested: true },
    });
    const edition: EditionResponse = {
      id: findEdition.id,
      bookId: findEdition.bookId,
      numberEdition: findEdition.numberEdition,
      isbn: findEdition.isbn,
      editorial: findEdition.editorial,
      numberPages: findEdition.numberPages,
      visits: findEdition.visits,
      authors: findEdition.author_edition.map((i) => ({
        id: i.author.id,
        name: i.author.name,
        lastname: i.author.lastname,
      })),
      dublinCore: findEdition.dublin_core,
      quotes: findEdition.quote.map((i) => ({
        id: i.id,
        quote: i.quote,
        formatId: i.quote_format.id,
        format: i.quote_format.format,
      })),
      file: findEdition.file,
    };
    return edition as EditionResponse;
  }

  async create(body: EditionDto, transaction: Transaction) {
    const { authorsId, ...data } = body;
    const { bookId, numberEdition, isbn } = data;

    const _isbn = isbn.replace(/[^0-9]+/g, '');

    await this.bookHelper.findOne({
      where: { id: bookId },
      transaction,
    });
    await this.editionHelper.findByNumberEdition(0, bookId, numberEdition);
    await this.editionHelper.findByIsbn(0, _isbn);

    data.isbn = _isbn;
    const newEdition = await this._editionEntity.create({ ...data }, { transaction });
    await this.assignAuthors(newEdition.id, authorsId, transaction);
    return newEdition as EditionEntity;
  }

  async update(id: number, body: EditionDto, transaction: Transaction) {
    const { authorsId, bookId, ...data } = body;
    const { numberEdition, isbn } = data;

    const _isbn = isbn.replace(/[^0-9]+/g, '');

    const findEdition = await this.editionHelper.findOne({
      where: { id },
    });
    await this.editionHelper.findByNumberEdition(id, findEdition.bookId, numberEdition);
    await this.editionHelper.findByIsbn(id, _isbn);

    data.isbn = _isbn;
    await findEdition.update({ ...data }, { transaction });
    await this.assignAuthors(id, authorsId, transaction);
    return findEdition as EditionEntity;
  }

  async delete(id: number, transaction: Transaction) {
    const findEdition = await this.editionHelper.findOne({
      where: { id },
      include: [
        { association: 'author_edition' },
        { association: 'dublin_core' },
        { association: 'quote' },
      ],
    });

    const book = await this.bookHelper.findOne({
      where: { id: findEdition.bookId },
      transaction,
    });
    if (!book) throw new Error('No encontramos el libro');

    for (let i = 0; i < findEdition.author_edition.length; i++) {
      const element = findEdition.author_edition[i];
      await element.destroy({ transaction });
    }

    // Delete dublin core
    if (findEdition.dublin_core) {
      await findEdition.dublin_core.destroy({ transaction });
    }

    // Delete file
    await this.fileService.deleteByEdition(id, transaction);

    // Delete quotes
    for (let i = 0; i < findEdition.quote.length; i++) {
      const element = findEdition.quote[i];
      await element.destroy({ transaction });
    }

    // Delete edition
    await findEdition.destroy({ transaction });
    return findEdition as EditionEntity;
  }

  async assignAuthors(id: number, authorsId: number[], transaction: Transaction) {
    await this.editionHelper.findOne({
      where: { id },
      transaction,
    });

    const findAuthors = await this._authorEntity.findAll({
      attributes: ['id'],
      where: { id: { [Op.in]: authorsId } },
    });

    const data = findAuthors.map((i) => ({
      authorId: i.id,
      editionId: id,
    }));

    await this._authorEditionEntity.destroy({
      where: { editionId: id },
      transaction,
    });

    await this._authorEditionEntity.bulkCreate(data, { transaction });
  }

  async validISBN(isbn: string): Promise<boolean> {
    const exists: number = await this._editionEntity.count({ where: { isbn } });
    return !exists;
  }

  async downloadBook(editionId: number): Promise<string> {
    const file = await this.fileService.findOneByEdition(editionId);
    if (!file) throw new Error('No encontramos el archivo');
    const fileBase64 = await this.storageService.getFileBase64(file.file);
    return fileBase64;
  }
  async downloadBookStream(editionId: number, res: rsp) {
  const file = await this.fileService.findOneByEdition(editionId);
  if (!file) throw new Error('No encontramos el archivo');

  // Usar el servicio de almacenamiento para enviar el archivo como stream
  return this.storageService.sendFileAsStream(file.file, res);
}
}
