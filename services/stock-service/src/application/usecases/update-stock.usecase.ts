import { IStockRepository } from '@/domain/repositories/IStockRepository.ts';
import { Stock } from '@/domain/entities/Stock.ts';
import {UpdateStockDTO} from "@/application/dtos/update-stock.dto.ts";

export class UpdateStockUseCase {
    constructor(private readonly repo: IStockRepository) {}
    async execute(input:UpdateStockDTO): Promise<Stock> {
        // Validation si nécessaire
        return this.repo.updateQuantity(input.stockId, input.quantity);
    }
}