import {ISaleRepository} from '@/domain/repositories/sale.repository'
import {Sale} from '@/domain/entities/sale.ts'
import {SaleDTO} from "@/application/dtos/sale.dtos.ts";
import {UpdateStockDTO} from "@/application/dtos/update-stock.dto.ts";
import {IStockRepository} from "@/domain/repositories/IStockRepository.ts";

export class CreateSale {
    constructor(private repo: ISaleRepository, private stockRepo: IStockRepository) {
    }

    async execute(data: SaleDTO): Promise<Sale> {
        if (data.items.length === 0) throw new Error('Pas de ventes à créer');
        for (const it of data.items) {
            const dto: UpdateStockDTO = {
                storeId: 1,
                productId: it.productId,
                quantity: it.quantity,
            }
            await this.stockRepo.updateStock(dto);
        }
        return this.repo.create(data)
    }
}
