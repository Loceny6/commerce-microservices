import { Stock } from './stock.entity'

export interface IStockRepository {
    findByStoreId(storeId: number): Promise<Stock[]>
}
