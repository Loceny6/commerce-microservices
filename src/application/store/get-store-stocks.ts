import {IStoreRepository} from "@/domains/store/store.repository.ts";

export async function getStoreStocksByStoreId(storeId: number, skip: number,
                                              size: number, repo: IStoreRepository) {
    const data = await repo.findStoreStocksByStoreId(storeId, skip, size)
    const totalItems = await repo.countStoresByType("REGULAR")
    return {totalItems, data}
}
