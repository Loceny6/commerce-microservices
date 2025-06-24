import {IStoreRepository} from '@/domains/store/store.repository'
import {StorePerformance} from '@/domains/store/store.entity'

export async function getStoresPerformance(skip: number, itemsByPage: number, repo: IStoreRepository): Promise<{totalItems: number; performances:
        StorePerformance[]
}> {
    const totalItems = await repo.countStoresByType("REGULAR")
    const performances = await repo.getStoresPerformance(skip, itemsByPage)
    return { totalItems, performances }
}
