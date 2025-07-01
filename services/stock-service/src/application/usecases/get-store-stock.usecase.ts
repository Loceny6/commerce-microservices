import {IStockRepository} from "@/domain/repositories/IStockRepository.ts";
import {GetStockDTO} from "@/application/dtos/get-stock.dto.ts";

export class GetStocksByStoreUseCase {
    constructor(private readonly repo: IStockRepository) {
    }
    async execute(
        storeId: number,
        take: number,
        skip: number
    ): Promise<GetStockDTO> {
        return await this.repo.findByStore(storeId, take, skip);
    }
}