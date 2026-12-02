export class ReportDto {
  columns: { key: string; label: string }[];
  reportName: string;
  reportId: number;
  source: number;
  careerId?: number;
  
}
