import { UpdateStockDTO } from "@/application/dtos/update-stock.dto.ts";
import axios from "axios";
import { IStockRepository } from "@/domain/repositories/IStockRepository.ts";

const BASEURL = process.env.BASE_URL;
const KONG_API_KEY = process.env.KONG_API_KEY;
const STOCK_API_TOKEN = process.env.STOCK_API_TOKEN;

export class StockApiClient implements IStockRepository {
    async reserveStock(input: UpdateStockDTO): Promise<void> {
        try {
            await axios.put(
                `${BASEURL}/stocks/stores/${input.storeId}/products/${input.productId}/reserve`,
                { quantity: input.quantity },
                {
                    headers: {
                        apikey: `${KONG_API_KEY}`,
                        Authorization: `Bearer ${STOCK_API_TOKEN}`,
                    }
                }
            );
        } catch (error) {
            throw new Error(`Impossible de mettre à jour le stock coté sale. ${error}`);
        }
    }
}