export interface QueryManagerInterface {
  paginate: { size: number; page: number } | null;
  baseQuery(columns: string, orderBy: string, limit: string): string;
  total(): string;
  data(): string;
}
