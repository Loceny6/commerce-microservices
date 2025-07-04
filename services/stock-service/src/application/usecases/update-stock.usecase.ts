import { IStockRepository } from '@/domain/repositories/IStockRepository';
import { Stock } from '@/domain/entities/Stock';
import {UpdateStockDTO} from "@/application/dtos/update-stock.dto";

export class UpdateStockUseCase {
    constructor(private readonly repo: IStockRepository) {}
    async execute(input:UpdateStockDTO): Promise<Stock> {
        return this.repo.updateQuantity(input);
    }
}