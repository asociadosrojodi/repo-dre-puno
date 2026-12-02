import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { FileEntity } from '../entities/file.entity';

@Injectable()
export class FileHelper {
  constructor(
    @InjectModel(FileEntity, ConnectionEnum.TENANT_CONNECTION)
    private _fileEntity: typeof FileEntity,
  ) { } 

  async findOne(options: {}) {
    const findFilePdf = await this._fileEntity.findOne(options);
    if (!findFilePdf) {
      console.log('__Error__', options)
      throw new Error(`No se encontro el archivo pdf`);
    }
    return findFilePdf
  }

  async findByEdition(editionId: number) {
    const findFilePdf = await this._fileEntity.count({
      where: { editionId },
    });
    if (findFilePdf) {
      throw new Error(`La edición id:${editionId} ya cuenta con un archivo pdf`);
    }
  }
}
