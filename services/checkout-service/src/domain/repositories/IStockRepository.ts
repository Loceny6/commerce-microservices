import {UpdateStockDTO} from "@/application/dtos/update-stock-dto.ts";

export interface IStockRepository {
    getAvailable(storeId:number,productId: number): Promise<number>;
    updateStock(data:UpdateStockDTO): Promise<void>;
}
