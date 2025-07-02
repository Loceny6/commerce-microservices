import { Cart } from '../entities/Cart.ts';
import {AddCartDTO} from "@/application/dtos/add-cart-dto.ts";
export interface ICartRepository {
    addItem(data:AddCartDTO): Promise<Cart>;
    getByCustomer(customerId: number): Promise<Cart>;
    clearCustomerCart(customerId: number): Promise<void>;
}