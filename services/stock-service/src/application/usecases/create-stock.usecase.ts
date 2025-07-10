import {IStockRepository} from '@/domain/repositories/IStockRepository';
import {Stock} from '@/domain/entities/Stock';
import {CreateStockDTO} from "@/application/dtos/create-stock.dto";
import {IStoreRepository} from "@/domain/repositories/IStoreRepository.ts";
import {IProductRepository} from "@/domain/repositories/IProductRepository.ts";

export class CreateStockUseCase {
    constructor(private readonly stockRepo: IStockRepository, private readonly storeRepo: IStoreRepository, private readonly productRepo: IProductRepository) {
    }
    async execute(input: CreateStockDTO): Promise<Stock> {
        if (!(await this.productRepo.exists(input.productId))) {
            throw new Error(`Produit ${input.productId} introuvable`);
        }
        if (!(await this.storeRepo.exists(input.storeId))) {
            throw new Error(`Magasin ${input.storeId} introuvable`);
        }
        return this.stockRepo.create(input);
    }
}