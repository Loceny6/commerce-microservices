export interface IStockRepository {
    getAvailable(storeId:number,productId: number): Promise<number>;
}
