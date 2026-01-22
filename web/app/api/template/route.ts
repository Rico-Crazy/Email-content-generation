import { NextResponse } from 'next/server';
import ExcelJS from 'exceljs';

export async function GET() {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Customers');

  // Set headers
  worksheet.columns = [
    { header: 'email', key: 'email', width: 35 },
    { header: 'identity', key: 'identity', width: 18 },
    { header: 'contact_name', key: 'contact_name', width: 22 },
  ];

  // Style header row
  const headerRow = worksheet.getRow(1);
  headerRow.font = { bold: true };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFE0E7FF' }
  };

  // Add sample data
  const sampleData = [
    { email: 'example@company.com', identity: 'customers', contact_name: 'John Smith' },
    { email: 'store@example.com', identity: 'brick & mortar', contact_name: 'Jane Doe' },
    { email: 'seller@amazon.com', identity: 'online seller', contact_name: '' },
    { email: 'hobby@gmail.com', identity: 'side hustler', contact_name: 'Mike' },
  ];

  sampleData.forEach(row => {
    worksheet.addRow(row);
  });

  // Add data validation (dropdown) for identity column (B2:B1000)
  for (let i = 2; i <= 1000; i++) {
    worksheet.getCell(`B${i}`).dataValidation = {
      type: 'list',
      allowBlank: false,
      formulae: ['"customers,brick & mortar,online seller,side hustler"'],
      showErrorMessage: true,
      errorTitle: 'Invalid Identity',
      error: 'Please select: customers, brick & mortar, online seller, or side hustler',
      errorStyle: 'error'
    };
  }

  // Generate buffer
  const buffer = await workbook.xlsx.writeBuffer();

  return new NextResponse(buffer, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename="midastoy_email_template.xlsx"'
    }
  });
}
