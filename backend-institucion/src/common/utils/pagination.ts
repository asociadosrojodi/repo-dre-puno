import { Model } from 'sequelize-typescript';
import Sequelize, { Attributes, FindAndCountOptions } from 'sequelize';

export async function Paginate(
  model: ModelStatic,
  paginationDto: PaginateDto,
  options?: QueryOptions,
) {
  const { page, limit } = paginationDto;

  let _options: QueryOptions;

  if (typeof options !== 'undefined') _options = { ...options };

  if (typeof page !== 'string') {
    _options.limit = limit;
    options.offset = page * limit;
  }

  const { count, rows } = await model.findAndCountAll(_options);

  return {
    rows,
    page: {
      total: count,
      page,
      limit,
    },
  };
}

export interface Page {}

export type ModelStatic = typeof Model & {
  new (values?: object, options?: Sequelize.BuildOptions): Model;
};

export type QueryOptions = Omit<FindAndCountOptions<Attributes<any>>, 'group'>;

export type PageAll = 'all';

export type PaginateDto = {
  limit: number;
  page: number | PageAll;
};
