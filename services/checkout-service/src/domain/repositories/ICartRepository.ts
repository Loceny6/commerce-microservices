import { SaleItem } from '../entities/SaleItem';

export interface ICartRepository {
    getItems(customerId: number): Promise<SaleItem[]>;
    clearCart(customerId: number): Promise<void>;
}
