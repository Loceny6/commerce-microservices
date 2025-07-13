import axios from 'axios';
import {IStockRepository} from '@/domain/repositories/IStockRepository.ts';
import dotenv from "dotenv";
import {UpdateStockDTO} from "@/application/dtos/update-stock-dto.ts";

dotenv.config();
const KONG_API_KEY = process.env.KONG_API_KEY!

export class StockApiClient implements IStockRepository {
    constructor(private baseUrl: string = process.env.BASE_URL!) {
    }

    async getAvailable(storeId: number, productId: number): Promise<number> {
        try {
            const res = await axios.get(
                `${this.baseUrl}/api/v1/stocks/stores/${storeId}/products/${productId}/stock`,
                {
                    headers: {
                        "apikey": `${KONG_API_KEY}`
                    }
                }
            );
            return res.data.data.quantity as number;
        } catch (error) {
            console.error(`Erreur lors de la récupération du stock pour le produit ${productId} dans le magasin ${storeId}:`, error);
            throw new Error(`Impossible de récupérer la quantité disponible pour produit ${productId} dans le magasin ${storeId} ${error}`);
        }
    }

    async updateStock(input: UpdateStockDTO): Promise<void> {
        try {
            await axios.put(
                `${this.baseUrl}/api/v1/stocks`,
                input,
                {
                    headers: {
                        "apikey": `${KONG_API_KEY}`
                    }
                }
            );
        } catch (error) {
            console.error('Erreur lors de la mise à jour du stock :', error);
            throw new Error(`Impossible de mettre à jour le stock ${KONG_API_KEY} ${error} ${JSON.stringify(input)}`);
        }
    }
}
