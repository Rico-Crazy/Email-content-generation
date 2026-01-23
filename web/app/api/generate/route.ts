import { NextRequest, NextResponse } from 'next/server';
import * as XLSX from 'xlsx';
import { Customer, GeneratedEmail, VALID_IDENTITIES } from '@/lib/types';
import { generateEmailForCustomer } from '@/lib/emailGenerator';

export const maxDuration = 300; // 5 minutes for Vercel

export async function POST(request: NextRequest) {
  const encoder = new TextEncoder();

  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const phaseStr = formData.get('phase') as string;
    const phase = parseInt(phaseStr) || 1;

    // Validate phase
    if (phase < 1 || phase > 4) {
      return NextResponse.json(
        { error: 'Invalid phase. Must be 1, 2, 3, or 4' },
        { status: 400 }
      );
    }

    if (!file) {
      return NextResponse.json(
        { error: 'No file uploaded' },
        { status: 400 }
      );
    }

    // Read file
    const arrayBuffer = await file.arrayBuffer();
    const workbook = XLSX.read(arrayBuffer, { type: 'array' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet) as Record<string, unknown>[];

    // Validate and parse customers
    const customers: Customer[] = [];
    const errors: string[] = [];

    for (let i = 0; i < data.length; i++) {
      const row = data[i];
      const rowNum = i + 2;

      const normalizedRow: Record<string, string> = {};
      for (const [key, value] of Object.entries(row)) {
        normalizedRow[key.toLowerCase().trim()] = String(value || '').trim();
      }

      const email = normalizedRow['email'];
      const identity = normalizedRow['identity'];
      const contactName = normalizedRow['contact_name'] || '';

      if (!email) {
        errors.push(`Row ${rowNum}: Missing email`);
        continue;
      }

      if (!identity) {
        errors.push(`Row ${rowNum}: Missing identity`);
        continue;
      }

      const identityLower = identity.toLowerCase();
      if (!VALID_IDENTITIES.includes(identityLower as any)) {
        errors.push(`Row ${rowNum}: Invalid identity "${identity}"`);
        continue;
      }

      customers.push({
        email,
        identity: identityLower,
        contact_name: contactName
      });
    }

    if (customers.length === 0) {
      return NextResponse.json(
        { error: 'No valid customers found', details: errors },
        { status: 400 }
      );
    }

    // Create streaming response for progress
    const stream = new ReadableStream({
      async start(controller) {
        const baseDate = new Date();
        const allEmails: GeneratedEmail[] = [];
        const total = customers.length;

        // Send initial progress
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'start', total, phase })}\n\n`));

        for (let i = 0; i < customers.length; i++) {
          const customer = customers[i];

          // Send progress update
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({
            type: 'progress',
            current: i + 1,
            total,
            email: customer.email
          })}\n\n`));

          const email = await generateEmailForCustomer(customer, phase, baseDate);
          allEmails.push(email);
        }

        // Generate Excel output
        const outputData = allEmails.map(email => ({
          'Email': email.email,
          'Contact Name': email.contactName,
          'Audience Type': email.identity,
          'Phase': email.phase,
          'Subject Line': email.subject,
          'Send Date': email.sendDate,
          'Send Time': email.sendTime,
          'Day': email.dayOfWeek,
          'Email Body': email.body
        }));

        const outputWorkbook = XLSX.utils.book_new();
        const outputWorksheet = XLSX.utils.json_to_sheet(outputData);

        outputWorksheet['!cols'] = [
          { wch: 30 }, { wch: 18 }, { wch: 15 }, { wch: 8 },
          { wch: 40 }, { wch: 12 }, { wch: 10 }, { wch: 12 }, { wch: 80 },
        ];

        XLSX.utils.book_append_sheet(outputWorkbook, outputWorksheet, 'Emails');
        const excelBuffer = XLSX.write(outputWorkbook, { type: 'base64', bookType: 'xlsx' });

        // Send complete with file data
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({
          type: 'complete',
          file: excelBuffer,
          filename: `midastoy_emails_phase${phase}_${Date.now()}.xlsx`
        })}\n\n`));

        controller.close();
      }
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });

  } catch (error) {
    console.error('Generation error:', error);
    return NextResponse.json(
      { error: 'Generation failed', details: String(error) },
      { status: 500 }
    );
  }
}
