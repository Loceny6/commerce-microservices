export interface IProductRepository{
    exists(productId: number): Promise<boolean>
}