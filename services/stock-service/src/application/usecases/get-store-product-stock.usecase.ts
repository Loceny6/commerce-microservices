import {IStockRepository} from "@/domain/repositories/IStockRepository.ts";
import {GetStockDTO} from "@/application/dtos/get-stock.dto.ts";
import {Stock} from "@/domain/entities/Stock.ts";

export class GetStoreProductStockUsecase {
    constructor(private readonly repo: IStockRepository) {
    }
    async execute(
        storeId: number,
        productId: number
    ): Promise<Stock> {
        return await this.repo.findStoreProductStock(storeId, productId);
    }
}