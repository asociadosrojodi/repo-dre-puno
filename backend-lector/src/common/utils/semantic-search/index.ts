import { PaginationDto, SemanticSearchDto, SortDto } from './dto';
import { ModelStatic, QueryOptions } from './types';

export class SemanticSearch {
  static queryPaginate = (paginationDto: PaginationDto, options?: QueryOptions) => {
    const { page, limit } = paginationDto;

    let _options: QueryOptions = {};

    if (typeof options !== 'undefined') _options = { ...options };

    console.log({ limit, page });
    if (typeof page !== 'string') {
      const offset = page * limit;
      _options.limit = limit;
      _options.offset = offset;
    }
    return _options;
  };

  static querySort = (listSortDto: Array<SortDto>, options?: QueryOptions) => {
    let _options: QueryOptions = {};

    if (typeof options !== 'undefined') {
      _options = { ...options };
      const [sort] = listSortDto.map((item) => Object.values(item));
      _options.order = sort;
    }

    return _options;
  };

  static apply = async (
    model: ModelStatic,
    semantics: SemanticSearchDto,
    options?: QueryOptions,
  ) => {
    const { pagination, sorts } = semantics;
    console.log({ pagination });
    const _options = SemanticSearch.querySort(
      sorts,
      SemanticSearch.queryPaginate(pagination, options),
    );

    const { count, rows } = await model.findAndCountAll(_options);

    return {
      rows,
      page: {
        total: count,
        ...pagination,
      },
    };
  };
}
