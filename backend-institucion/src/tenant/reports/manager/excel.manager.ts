const nodeExcelExport = require('node-excel-export');

export class ExcelManager {
  public data: any[];
  public columns: ExcelColumn[];

  constructor(data: any[], columns: ExcelColumn[]) {
    this.data = data;
    this.columns = columns;
  }

  generate() {
    const styles = {
      headerDark: {
        fill: { fgColor: { rgb: 'FF000000' } },
        font: { color: { rgb: 'FFFFFFFF' }, sz: 12, bold: true },
      },
    };
    let specification: any = {};
    this.columns.forEach((col) => {
      specification[col.key] = {
        displayName: col.label,
        width: 100,
        headerStyle: styles.headerDark,
      };
    });
    const data = this.data;
    const report = nodeExcelExport.buildExport(
      data.map((item) => ({
        name: item.name,
        specification,
        data: item.content,
      })),
    );
    return report;
  }
}
interface ExcelColumn {
  key: string;
  label: string;
}
