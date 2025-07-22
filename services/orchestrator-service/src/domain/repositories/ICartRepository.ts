import { CartDTO } from "@/interface/dtos/cart.dto";

export interface ICartRepository {
    getCartByCustomerId(customerId: number): Promise<CartDTO>;  
}