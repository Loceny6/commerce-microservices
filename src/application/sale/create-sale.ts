import { ISaleRepository } from '@/domains/sales/repositories/sale.repository'
import { Sale } from '@/domains/sales/entities/sale'

interface CreateSaleInput {
  storeId: number
  productId: number
  quantity: number
  pricePerUnit: number
}

export async function createSale(input: CreateSaleInput, repo: ISaleRepository) {
  const sale = Sale.create(input)
  return await repo.save(sale)
}
