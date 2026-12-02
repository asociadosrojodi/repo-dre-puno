import { AllowNull, Column, DataType, HasMany, Model, Table } from 'sequelize-typescript';
import { QuoteEntity } from './quote.entity';

@Table({
  tableName: 'quote_format',
  timestamps: false,
  paranoid: false,
})
export class QuoteFormatEntity extends Model {
  @AllowNull(false)
  @Column(DataType.STRING)
  format: string;

  @HasMany(() => QuoteEntity)
  quote: QuoteEntity[];
}
