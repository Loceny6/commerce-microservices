import { UpdateStockDTO } from "@/application/dtos/update-stock.dto.ts";
export interface IStockRepository {
    reserveStock(data: UpdateStockDTO): Promise<void>;
}