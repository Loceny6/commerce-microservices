import { Stock } from '../entities/Stock';
import {GetStockDTO} from "@/application/dtos/get-stock.dto.ts";

export interface IStockRepository {
    create(stock: Omit<Stock, 'id' | 'createdAt' | 'updatedAt'>): Promise<Stock>;
    updateQuantity(stockId: number, quantity: number): Promise<Stock>;
    findByStore(storeId: number, take:number, skip:number): Promise<GetStockDTO>;
}