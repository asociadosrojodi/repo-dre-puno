export enum ExcelImport {
  Filename = 'import_file.xlsx',
}

export const fileNameExcelImport = (req, file, callback) => {
  const name = ExcelImport.Filename;
  callback(null, `${name}`);
};
