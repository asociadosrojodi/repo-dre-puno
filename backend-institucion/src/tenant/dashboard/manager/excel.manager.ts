const nodeExcelExport = require('node-excel-export');

export class ExcelManager {
  public name: string;
  public data: unknown[];
  public columns: ExcelColumn[];

  constructor(name: string, data: unknown[], columns: ExcelColumn[]) {
    this.name = name;
    this.data = data;
    this.columns = columns;
  }

  generate() {
    const styles = {
      headerDark: {
        fill: {
          fgColor: {
            rgb: 'FF000000',
          },
        },
        font: {
          color: {
            rgb: 'FFFFFFFF',
          },
          sz: 12,
          bold: true,
        },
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
    const name = this.name;
    const report = nodeExcelExport.buildExport([{
      name,
      specification,
      data,
    }]);
    return report;
  }
}

interface ExcelColumn {
  key: string;
  label: string;
}
