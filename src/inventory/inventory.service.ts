import { Injectable } from '@nestjs/common';
import { Product, UnitOfMeasure } from './interfaces/product.interface';
import { randomUUID } from 'node:crypto';

@Injectable()
export class InventoryService {
  private products: Map<string, Product> = new Map();

  create(name: string, stock: number, unit: UnitOfMeasure): Product {
    if (stock < 0) throw new Error('El stock inicial no puede ser negativo.');

    const product: Product = {
      id: randomUUID().slice(0, 6), // ID corto para escribirlo fácil en consola
      name: name.trim(),
      stock,
      unit,
    };

    this.products.set(product.id, product);
    return product;
  }

  findAll(): Product[] {
    return Array.from(this.products.values());
  }

  updateStock(id: string, delta: number): Product {
    const product = this.products.get(id);
    if (!product) throw new Error(`Producto con ID "${id}" no encontrado.`);

    const newStock = product.stock + delta;
    if (newStock < 0) {
      throw new Error(`Stock insuficiente. Disponible: ${product.stock} ${product.unit}`);
    }

    product.stock = newStock;
    return product;
  }

  remove(id: string): void {
    if (!this.products.has(id)) {
      throw new Error(`Producto con ID "${id}" no encontrado.`);
    }
    this.products.delete(id);
  }
}