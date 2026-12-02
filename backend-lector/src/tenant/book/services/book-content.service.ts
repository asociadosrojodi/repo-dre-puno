import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { BookContentEntity } from '@/tenant/book/entities/book_content.entity';
import { FileEntity } from '@/tenant/book/entities/file.entity';

@Injectable()
export class BookContentService {
  constructor(
    @InjectModel(FileEntity, ConnectionEnum.TENANT_CONNECTION)
    private _fileEntity: typeof FileEntity,
    @InjectModel(BookContentEntity, ConnectionEnum.TENANT_CONNECTION)
    private _bookContentEntity: typeof BookContentEntity,
  ) { }

  async allExtractionText(editionId: number) {
    const findFile = await this._fileEntity.findOne({ where: { editionId } });
    const condition = {
      fileId: findFile.id,
    };

    const findBookContent = await this._bookContentEntity.findAll({
      attributes: [['page', 'pageIndex'], 'formattedContent'],
      where: condition,
    });

    return findBookContent;
  }
}
