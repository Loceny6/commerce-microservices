import { Sale } from '../entities/Sale';
import {CreateSaleDTO} from "@/application/dtos/create-sale-dto.ts";

export interface ISaleRepository {
    createSale(data: CreateSaleDTO): Promise<Sale>;
}
