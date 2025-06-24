import { IProductRepository } from '@/domains/product/product.repository'
import { Product } from '@/domains/product/product.entity'
import {CreateProductInput} from "@/application/product/dtos/product-input.ts";
export async function createProduct(input: CreateProductInput, repo: IProductRepository) {
  const product = Product.create(input)
  return await repo.save(product)
}
