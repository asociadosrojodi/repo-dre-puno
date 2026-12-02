import { ConnectionEnum } from '@/config/enums/connection.enum';
import { InstitutionRequest } from '@/config/request.model';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { EditionEntity } from '../entities/edition.entity';

@Injectable()
export class EditionHelper {
  constructor(

    @InjectModel(EditionEntity, ConnectionEnum.TENANT_CONNECTION)
    private readonly _editionEntity: typeof EditionEntity,
  ) {}

  async getOne(id: number, editionEntity: any) {
    const findEdition = await editionEntity.findOne({
      where: { id },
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

    if (!findEdition) {
      console.log('ERROR: EditionHelper => getOne()');
      throw new Error(`No encontramos la edición`);
    }

    const result = {
      id: findEdition.id,
      numberEdition: findEdition.numberEdition,
      rating: findEdition.rating,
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
      quotes: findEdition.quote.map((j) => ({
        id: j.id,
        format: j.quote_format.format,
        quote: j.quote,
      })),
      file: {
        front: findEdition.file?.front,
      },
    };

    return result;
  }

  async validate(editionId: number, isAssigned: boolean, institution: InstitutionRequest) {
    let editionEntity = this._editionEntity;
    let dbSource = institution.databaseName;

    const findEdition = await this.getOne(editionId, editionEntity);

    return { dbSource, findEdition };
  }
}
