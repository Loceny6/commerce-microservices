import { CartDTO } from "@/interface/dtos/cart.dto";

export interface ICartRepository {
    getCartByCustomerId(customerId: number): Promise<CartDTO>;  
    clearCart(customerId: number): Promise<boolean>;
}