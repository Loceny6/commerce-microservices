import { ISaleRepository } from '@/domain/repositories/sale.repository'
import { Sale } from '@/domain/entities/sale.ts'
import {CreateSaleDTO} from "@/application/dtos/sale.dtos.ts";

export class CreateSale {
    constructor(private repo: ISaleRepository) {}
    async execute(data: CreateSaleDTO): Promise<Sale> {
        return this.repo.create(data)
    }
}
