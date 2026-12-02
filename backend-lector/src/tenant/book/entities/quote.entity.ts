import { AllowNull, BelongsTo, Column, DataType, ForeignKey, Model, Table } from 'sequelize-typescript';
import { EditionEntity } from './edition.entity';
import { QuoteFormatEntity } from './quote_format.entity';

@Table({
  tableName: 'quote',
  timestamps: false,
  paranoid: false,
})
export class QuoteEntity extends Model {
  @ForeignKey(() => EditionEntity)
  @AllowNull(false)
  @Column(DataType.BIGINT)
  editionId: number;

  @ForeignKey(() => QuoteFormatEntity)
  @AllowNull(false)
  @Column(DataType.BIGINT)
  formatId: number;

  @AllowNull(false)
  @Column(DataType.STRING)
  quote: string;

  @BelongsTo(() => EditionEntity)
  edition: EditionEntity;

  @BelongsTo(() => QuoteFormatEntity)
  quote_format: QuoteFormatEntity;
}
