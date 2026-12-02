import Excel from 'exceljs'

export class ExportService {
  static async exportToExcel(cols: [], rows: {}[], name?: string) {
    const workbook = new Excel.Workbook()
    const worksheet = workbook.addWorksheet('Countries List')
    const fileName = name ? name : 'Reporte'

    worksheet.columns = cols

    rows.forEach((item) => {
      worksheet.addRow(item)
    })

    await workbook.xlsx.writeBuffer().then((buffer) => {
      const blob = new Blob([buffer], { type: 'applicationi/xlsx' })
      const url = window.URL.createObjectURL(blob)
      var a = document.createElement('a')
      a.href = url
      a.target = '_blank'
      a.download = `${fileName}.xlsx`
      document.body.appendChild(a)
      a.click()
    })
  }
}
