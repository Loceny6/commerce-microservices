import {IStockRepository} from "@/domain/repositories/IStockRepository";
import {Stock} from "@/domain/entities/Stock";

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