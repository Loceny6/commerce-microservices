import { IStoreRepository } from '@/domains/store/store.repository'

export async function getStoreInfo(storeId: number, repo: IStoreRepository) {
  return await repo.findById(storeId)
}