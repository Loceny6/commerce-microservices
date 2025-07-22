export interface IStockRepository {
    checkStockAvailability(sotoreId:number, productId: number, quantity: number): Promise<boolean>;
    reserve(storeId:number, items: { productId: number; quantity: number }[]): Promise<void>;
    release(storeId:number, items: {productId: number; quantity: number }[]): Promise<void>;
}