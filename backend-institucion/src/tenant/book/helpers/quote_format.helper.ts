import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { QuoteFormatEntity } from '../entities/quote_format.entity';

@Injectable()
export class QuoteFormatHelper {
  constructor(
    @InjectModel(QuoteFormatEntity, ConnectionEnum.TENANT_CONNECTION)
    private _quoteFormatEntity: typeof QuoteFormatEntity,
  ) { }

  async findOne(options: {}) {
    const findQuoteFormat = await this._quoteFormatEntity.findOne(options);
    if (!findQuoteFormat) {
      console.log('__Error__', options)
      throw new Error('No encontramos el formato de cita');
    }
    return findQuoteFormat;
  }

  async findByFormat(id: number, format: string) {
    const findQuoteFormat = await this._quoteFormatEntity.count({
      where: {
        id: { [Op.ne]: id },
        format,
      },
    });
    if (findQuoteFormat) {
      throw new Error(`Ya se encuentra el formato de cita:${format}`);
    }
  }
}
