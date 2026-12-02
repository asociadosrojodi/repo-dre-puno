import { Model } from 'sequelize-typescript';
import Sequelize, { Attributes, FindAndCountOptions } from 'sequelize';

export type ModelStatic = typeof Model & {
  new (values?: object, options?: Sequelize.BuildOptions): Model;
};

export type QueryOptions = Omit<FindAndCountOptions<Attributes<any>>, 'group'>;

export type PaginateDto = {
  limit: number;
  page: number | PageAll;
};

export type PageAll = 'all';

export type SortOrderType = 'ASC' | 'DESC';
