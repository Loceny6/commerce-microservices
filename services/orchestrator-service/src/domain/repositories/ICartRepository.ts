import { Cart } from '../entities/Cart';
import {AddCartDTO} from "@/application/dtos/add-cart-dto";
export interface ICartRepository {
    addItem(data:AddCartDTO): Promise<Cart>;
    getByCustomer(customerId: number): Promise<Cart>;
    clearCustomerCart(customerId: number): Promise<void>;
}