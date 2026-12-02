import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Transaction } from 'sequelize';
import { QuoteFormatDto } from '../dto/quote_format.dto';
import { QuoteEntity } from '../entities/quote.entity';
import { QuoteFormatEntity } from '../entities/quote_format.entity';
import { QuoteFormatHelper } from '../helpers/quote_format.helper';

@Injectable()
export class QuoteFormatService {
  constructor(
    @InjectModel(QuoteFormatEntity, ConnectionEnum.TENANT_CONNECTION)
    private _quoteFormatEntity: typeof QuoteFormatEntity,
    @InjectModel(QuoteEntity, ConnectionEnum.TENANT_CONNECTION)
    private _quoteEntity: typeof QuoteEntity,
    private readonly quoteFormatHelper: QuoteFormatHelper,
  ) { }

  async findAll() {
    return await this._quoteFormatEntity.findAll();
  }

  async create(body: QuoteFormatDto, transaction: Transaction) {
    const { format } = body;
    await this.quoteFormatHelper.findByFormat(0, format);
    const newQuoteFormat = await this._quoteFormatEntity.create(
      { ...body },
      { transaction }
    );
    return newQuoteFormat;
  }

  async update(id: number, body: QuoteFormatDto, transaction: Transaction) {
    const { format } = body;
    const findQuoteFormat = await this.quoteFormatHelper.findOne({
      where: { id }
    });
    await this.quoteFormatHelper.findByFormat(id, format);
    await findQuoteFormat.update(
      { ...body },
      { transaction }
    );
    return findQuoteFormat;
  }

  async delete(id: number, transaction: Transaction) {
    const findQuoteFormat = await this.quoteFormatHelper.findOne({
      where: { id }
    });
    const findQuotes = await this._quoteEntity.count({
      where: { formatId: id },
    });
    if (findQuotes) {
      throw new Error(`El formato de cita tiene citas asignadas`);
    }
    await findQuoteFormat.destroy({ transaction });
    return findQuoteFormat as QuoteFormatEntity;
  }
}
