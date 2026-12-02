import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { EditionEntity } from '@/tenant/book/entities/edition.entity';
import { FileEntity } from '@/tenant/book/entities/file.entity';
import { StorageService } from '@/common/services/storage.service';
import { ConnectionEnum } from '@/config/enums/connection.enum';

@Injectable()
export class PublicService {
  constructor(
    @InjectModel(EditionEntity, ConnectionEnum.TENANT_CONNECTION)
    private readonly editionEntity: typeof EditionEntity,
    @InjectModel(FileEntity, ConnectionEnum.TENANT_CONNECTION)
    private readonly fileEntity: typeof FileEntity,
    private readonly storageService: StorageService,
  ) {}

  async checkFileExists(editionId: number) {
    const edition = await this.editionEntity.findOne({
      where: {
        id: editionId,
      },
    });

    if (!edition) throw new NotFoundException('Edición no encontrada');

    const file = await this.fileEntity.findOne({
      where: {
        editionId: edition.id,
      },
    });
    if (!file) throw new NotFoundException('Registro de archivo no encontrada');

    const checkFile = await this.storageService.checkFile('./storage/' + file.file);

    return checkFile;
  }
}
