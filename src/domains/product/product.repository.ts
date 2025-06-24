import { Product } from './product.entity'

export interface IProductRepository {
  save(product: Product): Promise<Product>
  update(product: { productId: number, name?: string, description?: string, price?: number, category?: string }): Promise<Product>
  findById(productId: number): Promise<Product | null>
  delete(productId: number): Promise<void>
  findAll() : Promise<Product[]>
}
