import {UpdateStockDTO} from "@/application/dtos/update-stock.dto.ts";
export interface IStockRepository {
    updateStock(data:UpdateStockDTO): Promise<void>;
}