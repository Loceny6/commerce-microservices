import { Stock } from "@/domain/entities/Stock";
import { IStockRepository } from "@/domain/repositories/IStockRepository";

export class ReserveStockUseCase {
    constructor(private readonly repo: IStockRepository) {}
    async execute(storeId:number, productId:number,quantity:number): Promise<Stock> {
        return this.repo.reserveStock(storeId, productId, quantity);
    }
}