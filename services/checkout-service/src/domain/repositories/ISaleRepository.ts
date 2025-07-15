import { Cart } from '../entities/Cart.ts';
import {CreateSaleDTO} from "@/application/dtos/create-sale-dto.ts";

export interface ISaleRepository {
    createSale(data: CreateSaleDTO): Promise<Cart>;
}
