import { Injectable } from '@nestjs/common';
import * as ExcelJS from 'exceljs';
import PDFDocument = require('pdfkit');
import * as fs from 'node:fs';
import * as path from 'node:path';
import { Product } from '../inventory/interfaces/product.interface';

@Injectable()
export class ExportService {
  private readonly outputDir = path.join(process.cwd(), 'reports');

  private ensureOutputDir(): void {
    if (!fs.existsSync(this.outputDir)) {
      fs.mkdirSync(this.outputDir, { recursive: true });
    }
  }

  async exportToExcel(products: Product[]): Promise<string> {
    this.ensureOutputDir();
    const filePath = path.join(this.outputDir, `inventario-${Date.now()}.xlsx`);

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Inventario');

    // Definir columnas y anchos
    sheet.columns = [
      { header: 'ID', key: 'id', width: 12 },
      { header: 'Producto', key: 'name', width: 32 },
      { header: 'Stock', key: 'stock', width: 12 },
      { header: 'Unidad', key: 'unit', width: 15 },
    ];

    // Estilo para el encabezado
    const headerRow = sheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF1E293B' },
    };

    // Agregar filas
    products.forEach((product) => {
      sheet.addRow(product);
    });

    await workbook.xlsx.writeFile(filePath);
    return filePath;
  }

  async exportToPdf(products: Product[]): Promise<string> {
    this.ensureOutputDir();
    const filePath = path.join(this.outputDir, `inventario-${Date.now()}.pdf`);

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 40 });
      const stream = fs.createWriteStream(filePath);

      doc.pipe(stream);

      // Título y fecha
      doc.fontSize(18).font('Helvetica-Bold').text('Reporte de Inventario', { align: 'center' });
      doc.fontSize(10).font('Helvetica').text(`Generado: ${new Date().toLocaleString()}`, { align: 'center' });
      doc.moveDown(2);

      // Encabezados de tabla
      const tableTop = doc.y;
      doc.font('Helvetica-Bold').fontSize(11);
      doc.text('ID', 40, tableTop);
      doc.text('Producto', 120, tableTop);
      doc.text('Stock', 350, tableTop);
      doc.text('Unidad', 430, tableTop);

      doc.moveTo(40, tableTop + 15).lineTo(540, tableTop + 15).stroke();

      // Filas de productos
      let y = tableTop + 25;
      doc.font('Helvetica').fontSize(10);

      for (const item of products) {
        if (y > 720) {
          doc.addPage();
          y = 50;
        }
        doc.text(item.id, 40, y);
        doc.text(item.name, 120, y, { width: 220 });
        doc.text(String(item.stock), 350, y);
        doc.text(item.unit, 430, y);
        y += 22;
      }

      doc.end();

      stream.on('finish', () => resolve(filePath));
      stream.on('error', (err) => reject(err));
    });
  }
}