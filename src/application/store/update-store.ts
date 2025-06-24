import { IStoreRepository } from '@/domains/store/store.repository'

interface UpdateStoreInput {
  storeId: number
  name?: string
  adresse?: string
  type?: string
}

export async function updateStore(input: UpdateStoreInput, repo: IStoreRepository) {
  return await repo.update(input)
}