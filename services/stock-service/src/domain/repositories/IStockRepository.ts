import { Stock } from '../entities/Stock';
import {GetStockDTO} from "@/application/dtos/get-stock.dto.ts";
import {UpdateStockDTO} from "@/application/dtos/update-stock.dto.ts";

export interface IStockRepository {
    create(stock: Omit<Stock, 'id' | 'createdAt' | 'updatedAt'>): Promise<Stock>;
    updateQuantity(data:UpdateStockDTO): Promise<Stock>;
    findByStore(storeId: number, take:number, skip:number): Promise<GetStockDTO>;
    findStoreProductStock(storeId:number, productId: number): Promise<Stock>;
}