import { CartItem } from '../entities/CartItem.ts';

export interface ICartRepository {
    getItems(customerId: number): Promise<CartItem[]>;
    clearCart(customerId: number): Promise<void>;
}
