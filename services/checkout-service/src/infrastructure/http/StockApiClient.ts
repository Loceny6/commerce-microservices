import axios from 'axios';
import {IStockRepository} from '@/domain/repositories/IStockRepository.ts';
import dotenv from "dotenv";
import {UpdateStockDTO} from "@/application/dtos/update-stock-dto.ts";

dotenv.config();
const KONG_API_KEY = process.env.KONG_API_KEY!
const BASE_URL = process.env.BASE_URL!
const STOCK_SERVICE_API_TOKEN = process.env.STOCK_SERVICE_API_TOKEN!

export class StockApiClient implements IStockRepository {
    async getAvailable(storeId: number, productId: number): Promise<number> {
        try {
            const res = await axios.get(
                `${BASE_URL}/stocks/stores/${storeId}/products/${productId}/stock`,
                {
                    headers: {
                        apikey: `${KONG_API_KEY}`,
                        Authorization: STOCK_SERVICE_API_TOKEN
                    }
                }
            );
            return res.data.data.quantity as number;
        } catch (error) {
            throw new Error(`Impossible de récupérer la quantité disponible pour produit ${productId} dans le magasin ${storeId} ${error}`);
        }
    }
}
