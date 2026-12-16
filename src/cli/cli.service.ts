import { Injectable } from '@nestjs/common';
import * as readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { InventoryService } from '../inventory/inventory.service';
import { UnitOfMeasure } from '../inventory/interfaces/product.interface';
import { ExportService } from 'src/export/export.service';

@Injectable()
export class CliService {
  private rl = readline.createInterface({ input, output });

  constructor(
    private readonly inventoryService: InventoryService,
    private readonly exportService: ExportService
  ) { }

  async start(): Promise<void> {
    let running = true;

    while (running) {
      console.log('\n=== GESTOR DE INVENTARIO ===');
      console.log('1. Listar productos');
      console.log('2. Agregar producto');
      console.log('3. Registrar entrada de stock (+)');
      console.log('4. Registrar salida de stock (-)');
      console.log('5. Eliminar producto');
      console.log('6. Exportar listado a Excel (.xlsx)');
      console.log('7. Exportar listado a PDF (.pdf)');
      console.log('0. Salir');

      const option = await this.rl.question('\nSelecciona una opción: ');

      try {
        switch (option.trim()) {
          case '1':
            this.listProducts();
            break;
          case '2':
            await this.addProduct();
            break;
          case '3':
            await this.adjustStock(1);
            break;
          case '4':
            await this.adjustStock(-1);
            break;
          case '5':
            await this.deleteProduct();
            break;
          case '6':
            await this.handleExport('excel');
            break;
          case '7':
            await this.handleExport('pdf');
            break;
          case '0':
            running = false;
            break;
          default:
            console.log('Opción no válida.');
        }
      } catch (error) {
        console.error(`\n[Error]: ${(error as Error).message}`);
      }
    }

    this.rl.close();
    console.log('Sistema cerrado.');
  }

  private listProducts(): void {
    const items = this.inventoryService.findAll();
    if (items.length === 0) {
      console.log('\nEl inventario está vacío.');
      return;
    }
    console.table(items);
  }

  private async addProduct(): Promise<void> {
    const name = await this.rl.question('Nombre del producto: ');
    const stockRaw = await this.rl.question('Stock inicial: ');
    const unitRaw = await this.rl.question('Unidad (unidad, kg, litro, caja, metro): ');

    const stock = Number(stockRaw);
    if (Number.isNaN(stock)) throw new Error('El stock debe ser un número.');

    const validUnits: UnitOfMeasure[] = ['unidad', 'kg', 'litro', 'caja', 'metro'];
    const unit = unitRaw.trim().toLowerCase() as UnitOfMeasure;
    if (!validUnits.includes(unit)) throw new Error('Unidad de medida no válida.');

    const created = this.inventoryService.create(name, stock, unit);
    console.log(`\nProducto agregado con ID: ${created.id}`);
  }

  private async adjustStock(sign: 1 | -1): Promise<void> {
    const id = await this.rl.question('ID del producto: ');
    const qtyRaw = await this.rl.question('Cantidad: ');
    const qty = Number(qtyRaw);

    if (Number.isNaN(qty) || qty <= 0) {
      throw new Error('La cantidad debe ser un número mayor a 0.');
    }

    const updated = this.inventoryService.updateStock(id.trim(), qty * sign);
    console.log(`\nStock actualizado: ${updated.name} -> ${updated.stock} ${updated.unit}`);
  }

  private async deleteProduct(): Promise<void> {
    const id = await this.rl.question('ID del producto a eliminar: ');
    this.inventoryService.remove(id.trim());
    console.log('\nProducto eliminado.');
  }

  private async handleExport(format: 'excel' | 'pdf'): Promise<void> {
    const items = this.inventoryService.findAll();
    if (items.length === 0) {
      console.log('\nNo hay productos en el inventario para exportar.');
      return;
    }

    const savedPath =
      format === 'excel'
        ? await this.exportService.exportToExcel(items)
        : await this.exportService.exportToPdf(items);

    console.log(`\nArchivo generado correctamente en:\n${savedPath}`);
  }
}