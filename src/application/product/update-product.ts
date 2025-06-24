import { IProductRepository } from '@/domains/product/product.repository'
import {UpdateProductInput} from "@/application/product/dtos/product-input.ts";



export async function updateProduct(input: UpdateProductInput, repo: IProductRepository) {
  return await repo.update(input)
}
