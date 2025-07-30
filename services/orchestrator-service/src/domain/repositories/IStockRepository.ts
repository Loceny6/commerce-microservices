export interface IStockRepository {
    reserve(storeId:number, items: { productId: number; quantity: number }[]): Promise<boolean>;
    release(storeId:number, items: {productId: number; quantity: number }[]): Promise<boolean>;
}