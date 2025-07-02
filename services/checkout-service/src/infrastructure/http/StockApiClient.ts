import axios from 'axios';
import { IStockRepository } from '@/domain/repositories/IStockRepository.ts';
import dotenv from "dotenv";
import {UpdateStockDTO} from "@/application/dtos/update-stock-dto.ts";
dotenv.config();
export class StockApiClient implements IStockRepository {
    constructor(private baseUrl: string = process.env.STOCK_SERVICE_URL!) {}

    async getAvailable(productId: number): Promise<number> {
        const res = await axios.get(`${this.baseUrl}/api/v1//stores/:storeId/product/:productId/${productId}/stock`);
        return res.data.data.quantity as number;
    }
    async updateStock(input:UpdateStockDTO): Promise<void> {
        await axios.put(`${this.baseUrl}/api/v1/stocks`, {input});
    }
}
