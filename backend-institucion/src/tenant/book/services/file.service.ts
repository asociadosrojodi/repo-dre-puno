import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { MemoryStoredFile } from 'nestjs-form-data';
import { Op, Transaction } from 'sequelize';
import { FileDto } from '../dto/file.dto';
import { FileFrontDto } from '../dto/file_front.dto';
import { FileEntity } from '../entities/file.entity';
import { EditionHelper } from '../helpers/edition.helper';
import { FileHelper } from '../helpers/file.helper';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { StorageService } from '@/common/services/storage.service';
import { BookContentEntity } from '../entities/book_content.entity';
import * as fs from 'fs';

@Injectable()
export class FileService {
  constructor(
    @InjectModel(FileEntity, ConnectionEnum.TENANT_CONNECTION)
    private _fileEntity: typeof FileEntity,
    @InjectModel(BookContentEntity, ConnectionEnum.TENANT_CONNECTION)
    private _bookContentEntity: typeof BookContentEntity,
    private readonly fileHelper: FileHelper,
    private readonly editionHelper: EditionHelper,
    private readonly storageService: StorageService,
  ) {}

  private pathPdf = 'document';
  private pathFront = 'front';
  private pageSize = 10;

  async findAll() {
    return await this._fileEntity.findAll();
  }

  async findOneByEdition(editionId: number) {
    const findFile = await this.fileHelper.findOne({
      where: { editionId },
    });
    return findFile as FileEntity;
  }

  async create(
    editionId: number,
    isDownloadable: boolean,
    body: FileDto,
    transaction: Transaction,
  ) {
    const { file } = body;
    await this.editionHelper.findOne({ where: { id: editionId } });
    await this.fileHelper.findByEdition(editionId);
    const { relativePathPdf, realtivePathImg } = await this.saveFileToStorage(file);
    const encryptedFileUrl = '';

    const newFile = await this._fileEntity.create(
      {
        editionId,
        file: relativePathPdf,
        isDownloadable,
        front: realtivePathImg,
        encryptedFileUrl,
      },
      { transaction },
    );
    // await this.extractionOne(newFile.id, transaction);
    return newFile as FileEntity;
  }

  async update(id: number, isDownloadable: boolean, body: FileDto, transaction: Transaction) {
    const { file } = body;

    const findFile = await this.fileHelper.findOne({ where: { id } });
    await this.deleteFileToStorage(findFile.file, findFile.front);

    await this.storageService.destroy({
      path: findFile.encryptedFileUrl,
    });

    const { relativePathPdf, realtivePathImg } = await this.saveFileToStorage(file);

    const encryptedFileUrl = '';

    await findFile.update(
      {
        file: relativePathPdf,
        isDownloadable,
        front: realtivePathImg,
        encryptedFileUrl,
      },
      { transaction },
    );
    // await this.extractionOne(findFile.id, transaction);
    return findFile as FileEntity;
  }

  async delete(id: number, transaction: Transaction) {
    const findFile = await this.fileHelper.findOne({ where: { id } });
    await findFile.destroy({ transaction });
    await this.deleteExtractionFile(findFile.id, transaction);
    return findFile as FileEntity;
  }

  async saveFileToStorage(file: MemoryStoredFile) {
    const date = Date.now();
    const extension = file.originalName.split('.').pop();
    const relativePathPdf = await this.storageService.saveFile(
      this.pathPdf,
      file.buffer,
      `${date}`,
      extension,
    );
    const realtivePathImg = await this.storageService.generateFront(relativePathPdf, `${date}`);
    return { relativePathPdf, realtivePathImg };
  }

  async deleteFileToStorage(file: string, front: string) {
    await this.storageService.delete(file);
    await this.storageService.delete(front);
  }

  async updateFront(id: number, body: FileFrontDto, transaction: Transaction) {
    const { file } = body;
    const findFile = await this.fileHelper.findOne({ where: { id } });
    await this.storageService.delete(findFile.front);
    const date = Date.now();
    const extension = file.originalName.split('.').pop();
    const realtivePathImg = await this.storageService.saveFile(
      this.pathFront,
      file.buffer,
      `${date}`,
      extension,
    );
    await findFile.update({ front: realtivePathImg }, { transaction });
    return findFile as FileEntity;
  }

  async deleteByEdition(editionId: number, transaction: Transaction) {
    const findFile = await this._fileEntity.findOne({
      where: { editionId },
    });
    if (findFile) {
      await this.delete(findFile.id, transaction);
    }
  }

  async generateFront() {
    let count = 0;

    const findFiles = await this._fileEntity.findAll({
      where: { front: { [Op.eq]: '' } },
    });

    for (const i of findFiles) {
      const pathFile = './storage/' + i.file;
      let { exists, message } = await this.storageService.checkFile(pathFile);
      if (exists) {
        const nameImg = i.file.slice(8, -4);
        const realtivePathImg = await this.storageService.generateFront(i.file, nameImg);
        await i.update({ front: realtivePathImg });
        count++;
      } else {
        console.log(message);
      }
    }

    return { count };
  }

  // TODO: Extraer texto de las paginas
  async extractionOne(fileId: number, transaction: Transaction) {
    const findFile = await this._fileEntity.findByPk(fileId, { transaction });
    const data = await this.storageService.extractionText(findFile);
    if (data) {
      await this.deleteExtractionFile(fileId, transaction);
      await this._bookContentEntity.bulkCreate(data, { transaction });
    }
  }

  async deleteExtractionFile(fileId: number, transaction: Transaction) {
    await this._bookContentEntity.destroy({
      where: { fileId },
      transaction,
    });
  }

  // TODO: Extrarción del texto de todos los libros ya subidos
  async extractionAll(transaction: Transaction) {
    try {
      const findFiles = await this._fileEntity.findAll();

      await this._bookContentEntity.truncate({ transaction });

      console.log('find files', findFiles.length);
      let data = [];
      let i = 0;
      await Promise.all(
        findFiles.map(async (file) => {
          const result = await this.storageService.extractionText(file);
          console.log(`Run file ${file.file}`);
          if (result && result.length >= 0) {
            i++;
            data.push(...result);
          }
        }),
      );

      await this._bookContentEntity.bulkCreate(data, { transaction });
      console.log('Importación success ', i);
    } catch (error) {
      console.log({ error });
    }
  }

  async allExtractionText(editionId: number, page: number) {
    const findFile = await this._fileEntity.findOne({
      where: { editionId },
    });

    const condition = {
      fileId: findFile.id,
    };

    const findBookContent = await this._bookContentEntity.findAll({
      attributes: [['page', 'pageIndex'], 'content'],
      where: condition,
    });

    return findBookContent;
  }

  async searchText(editionId: number, page: number, search: string) {
    const findFile = await this._fileEntity.findOne({
      where: { editionId },
    });

    const condition = {
      fileId: findFile.id,
      content: { [Op.like]: `%${search}%` },
    };

    const findBookContent = await this._bookContentEntity.findAll({
      attributes: [['page', 'pageIndex'], 'content'],
      where: condition,
      limit: this.pageSize,
      offset: page * this.pageSize,
    });

    const count = await this._bookContentEntity.count({
      where: condition,
    });

    const result = {
      page: parseInt(`${page}`),
      pageSize: this.pageSize,
      total: count,
      text: findBookContent,
    };

    return result;
  }

  async upload(
    body: {
      file: Express.Multer.File;
      editionId: number;
      isNew: boolean;
      isDownloadable: boolean;
      totalChunks: number;
      currentChunk: number;
      fileExtension: string;
      fileName?: string;
    },
    t: Transaction,
  ) {
    const {
      file,
      editionId,
      isNew,
      isDownloadable,
      totalChunks,
      currentChunk,
      fileExtension,
      fileName,
    } = body;

    let findFile: FileEntity;
    if (isNew) {
      await this.editionHelper.findOne({ where: { id: editionId } });
      await this.fileHelper.findByEdition(editionId);
    } else {
      findFile = await this.fileHelper.findOne({ where: { editionId } });
    }

    const date = Date.now();
    const newName = date.toString();
    const { relativePathPdf, name } = await this.storageService.saveFileByChunks(
      file,
      totalChunks,
      currentChunk,
      newName, 
      this.pathPdf,
      fileExtension,
      fileName,
    );
    if (currentChunk === totalChunks - 1) {
      const realtivePathImg = findFile ? findFile.front : './storage/default.jpg';
      const record = {
        editionId,
        file: relativePathPdf,
        isDownloadable,
        front: realtivePathImg,
        encryptedFileUrl: '',
      };

      if (isNew) {
        findFile = await this._fileEntity.create(record, { transaction: t });
      } else {
        await this.deleteFileToStorage(findFile.file, findFile.front);

        await this.storageService.destroy({
          path: findFile.encryptedFileUrl,
        });

        await findFile.update(record, { transaction: t });
      }
 
      // await this.extractionOne(findFile.id, t);

      return { id: findFile.id, name, front: realtivePathImg };
    }

    return { id: 0, name, front: '' };
  }
}
