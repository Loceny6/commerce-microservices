import {Store, StorePerformance} from "./store.entity";
import {Stock} from "@/domains/stock/stock.entity.ts";
import {StoreType} from "@prisma/client";

export interface IStoreRepository {
  update(data: { storeId: number; name?: string; adresse?: string; type?: string }): Promise<Store>
  findById(storeId: number): Promise<Store | null>
  findStoreStocksByStoreId(storeId: number, skip:number, itemsByPage:number): Promise<Stock[]>
  countStoresByType(type: StoreType):Promise<number>
  getStoresPerformance(skip: number, size: number): Promise<StorePerformance[]>
}