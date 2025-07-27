import { ISaleRepository } from '@/domain/repositories/sale.repository'
import { Sale } from '@/domain/entities/sale.ts'
import { SaleDTO } from "@/application/dtos/sale.dtos.ts";
import { UpdateStockDTO } from "@/application/dtos/update-stock.dto.ts";
import { IStockRepository } from "@/domain/repositories/IStockRepository.ts";
import { IPaymentRepository } from '@/domain/repositories/IPaymentRepository';

export class CreateSale {
    constructor(private readonly repo: ISaleRepository, private readonly stockRepo: IStockRepository, private readonly paymentRepo: IPaymentRepository) { }

    async execute(data: SaleDTO): Promise<Sale> {

        if (data.items.length === 0) throw new Error('Pas de ventes à créer');
        if (data.items.some(item => item.quantity <= 0)) {
            throw new Error('Quantité doit être supérieure à 0');
        }
        if (data.items.some(item => item.unitPrice <= 0)) {
            throw new Error('Prix unitaire doit être supérieur à 0');
        }

        if (!data.paymentId) {
            const paymentId = await this.paymentRepo.pay({
                amount: data.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0),
                method: 'CASH'
            });
            if (!paymentId) {
                throw new Error('Échec du paiement');
            }
            data.paymentId = paymentId;
        }

        const sale = this.repo.create(data)
        
        if (data.storeId !== 1) {
            for (const it of data.items) {
                const dto: UpdateStockDTO = {
                    storeId: data.storeId,
                    productId: it.productId,
                    quantity: it.quantity,
                }
                await this.stockRepo.reserveStock(dto);
            }
        }
        return sale
    }
}
