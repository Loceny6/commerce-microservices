import { ISaleRepository } from '@/domain/repositories/sale.repository'
import { Sale } from '@/domain/entities/sale.ts'
import { SaleDTO } from "@/application/dtos/sale.dtos.ts";

export class CreateSaleUseCase {
    constructor(private readonly repo: ISaleRepository) { }

    async execute(data: SaleDTO): Promise<Sale> {

        if (data.items.length === 0) throw new Error('Pas de ventes à créer');
        if (data.items.some(item => item.quantity <= 0)) {
            throw new Error('Quantité doit être supérieure à 0');
        }
        if (data.items.some(item => item.unitPrice <= 0)) {
            throw new Error('Prix unitaire doit être supérieur à 0');
        }
        const sale = this.repo.create(data)
        return sale
    }
}
