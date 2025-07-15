import {ISaleRepository} from "@/domain/repositories/ISaleRepository";
import {Sale} from "@/domain/entities/Sale";
import {CreateSaleDTO} from "@/application/dtos/create-sale-dto";
export class CreateSaleUsecase{
    constructor(private repo:ISaleRepository) {}
    async execute(data: CreateSaleDTO): Promise<Sale> {
        return this.repo.createSale(data);
    }
}