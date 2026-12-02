import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { QuoteEntity } from '../entities/quote.entity';

@Injectable()
export class QuoteHelper {
  constructor(
    @InjectModel(QuoteEntity, ConnectionEnum.TENANT_CONNECTION)
    private _quoteEntity: typeof QuoteEntity,
  ) { }

  async findOne(options: {}) {
    const findQuote = await this._quoteEntity.findOne(options);
    if (!findQuote) {
      throw new Error(`No encontramos la cita`);
    }
    return findQuote;
  }

  async findByEdition(editionId: number, formatId: number) {
    const findQuote = await this._quoteEntity.count({
      where: { editionId, formatId },
    });
    if (findQuote) {
      throw new Error(`La edición id:${editionId} ya cuenta con el formato de cita`);
    }
  }
}
