import PDFDocument from 'pdfkit';
import { ReadingWithText } from './types.js';

export async function buildLiturgicalPdf(params: {
  date: string;
  season: string;
  typeLabel: string;
  translation: string;
  readings: ReadingWithText[];
}): Promise<Buffer> {
  const doc = new PDFDocument({ margin: 50 });
  const chunks: Buffer[] = [];

  return new Promise((resolve) => {
    doc.on('data', (chunk) => chunks.push(chunk as Buffer));
    doc.on('end', () => resolve(Buffer.concat(chunks)));

    doc.fontSize(20).text('Lecionário de Leituras Bíblicas', { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(12).text(`Data: ${params.date}`, { align: 'center' });
    doc.text(`Tempo litúrgico: ${params.season}`, { align: 'center' });
    doc.text(`Tipo: ${params.typeLabel}`, { align: 'center' });
    doc.text(`Tradução: ${params.translation}`, { align: 'center' });

    doc.moveDown(1.5);
    for (const reading of params.readings) {
      doc.fontSize(14).text(`${reading.title} — ${reading.reference}`);
      doc.moveDown(0.4);
      doc.fontSize(11).text(reading.text, { align: 'justify' });
      doc.moveDown(1);
    }

    doc.end();
  });
}
