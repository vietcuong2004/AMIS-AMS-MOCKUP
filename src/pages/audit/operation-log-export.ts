import { strToU8, zipSync } from 'fflate'

const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }

function spreadsheetXml(rows: string[][], sheetName: 'Operation log' | 'Inventory assets') {
  const cell = (value: string) => `<Cell><Data ss:Type="String">${value.replace(/[&<>"]/g, char => entities[char])}</Data></Cell>`
  const sheet = rows.map(row => '<Row>' + row.map(cell).join('') + '</Row>').join('')
  return `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
<Worksheet ss:Name="${sheetName}"><Table>${sheet}</Table></Worksheet>
</Workbook>`
}

function downloadFile(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function exportOperationLog(rows: string[][], auditId: string, filePrefix = 'nhat-ky-kiem-ke') {
  downloadFile(new Blob([spreadsheetXml(rows, 'Operation log')], { type: 'application/vnd.ms-excel;charset=utf-8' }),
    `${filePrefix}-${auditId}.xml`)
}

export function exportAuditAssets(rows: string[][], auditId: string) {
  downloadFile(new Blob([spreadsheetXml(rows, 'Inventory assets')], { type: 'application/vnd.ms-excel;charset=utf-8' }),
    `tai-san-kiem-ke-${auditId}.xml`)
}

export function exportAuditAssetsByGroup(groups: { name: string, rows: string[][] }[], auditId: string) {
  const files = Object.fromEntries(groups.map(({ name, rows }, index) => {
    const safeName = name.replace(/[<>:"/\\|?*]/g, '-').trim()
    const suffix = safeName ? `-${Array.from(safeName).slice(0, 65).join('')}` : ''
    return [`${index + 1}${suffix}.xml`, strToU8(spreadsheetXml(rows, 'Inventory assets'))]
  }))
  const zip = zipSync(files)
  downloadFile(new Blob([new Uint8Array(zip)], { type: 'application/zip' }), `tai-san-kiem-ke-${auditId}.zip`)
}
