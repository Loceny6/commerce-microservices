import { Product } from './product.entity'

export class ProductService {
  validate(product: Product): void {
    if (!product.name.trim()) throw new Error("Le nom du produit est requis.")
    if (product.price < 0) throw new Error("Le prix ne peut pas être négatif.")
  }
}
