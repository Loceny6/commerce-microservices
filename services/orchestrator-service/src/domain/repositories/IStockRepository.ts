export interface IStockRepository {
    checkStockAvailability(productId: number, quantity: number): Promise<boolean>;
    reserve(items: { productId: number; quantity: number }[]): Promise<void>;
    release(items: { productId: number; quantity: number }[]): Promise<void>;
}