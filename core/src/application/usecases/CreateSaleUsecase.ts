import {ISaleRepository} from "@/domain/repositories/ISaleRepository";
import {SaleDTO} from "@/application/dtos/sale-dto";
export class CreateSaleUsecase{
    constructor(private repo:ISaleRepository) {}
    async execute(data: SaleDTO): Promise<SaleDTO> {
        return this.repo.createSale(data);
    }
}