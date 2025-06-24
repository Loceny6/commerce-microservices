import { IStockRepository } from '@/domains/stock/repositories/stock.repository'

export async function getStock(productId: number, repo: IStockRepository) {
  return await repo.getStockLevel(productId)
}
