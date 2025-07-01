import { IStockRepository } from '@/domain/repositories/IStockRepository.ts';
import { Stock } from '@/domain/entities/Stock.ts';
import {CreateStockDTO} from "@/application/dtos/create-stock.dto.ts";

export class CreateStockUseCase {
    constructor(private readonly repo: IStockRepository) {}
    async execute(input: CreateStockDTO): Promise<Stock> {
        return this.repo.create(input);
    }
}