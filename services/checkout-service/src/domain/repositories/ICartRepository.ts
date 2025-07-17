import {CartDTO} from "@/application/dtos/cart.dto.ts";

export interface ICartRepository {
    getCustomerCart(customerId: number): Promise<CartDTO>;
    clearCustomerCart(customerId: number): Promise<void>;
}
