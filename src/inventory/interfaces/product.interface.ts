export type UnitOfMeasure = 'unidad' | 'kg' | 'litro' | 'caja' | 'metro';

export interface Product {
  id: string;
  name: string;
  stock: number;
  unit: UnitOfMeasure;
}