import {ICartRepository} from '@/domain/repositories/ICartRepository';
import {IStockRepository} from '@/domain/repositories/IStockRepository';
import {ISaleRepository} from '@/domain/repositories/ISaleRepository';
import {SaleDto} from "@/application/dtos/sale-dto.ts";
export class CheckoutUseCase {
    constructor(
        private cartRepo: ICartRepository,
        private stockRepo: IStockRepository,
        private saleRepo: ISaleRepository
    ) {
    }
    async execute(customerId: number): Promise<SaleDto> {
        const cart = await this.cartRepo.getCustomerCart(customerId);
        if (!cart || cart.items.length === 0) throw new Error('Panier vide');
        let total = 0;
        for (const it of cart.items) {
            const avail = await this.stockRepo.getAvailable(1, it.productId);
            if (avail < it.quantity) {
                throw new Error(`Stock insuffisant pour produit ${it.productId}`);
            }
            total += it.quantity*it.unitPrice;
        }

        const dto: SaleDto = {
            userId: customerId,
            userType: 'customer',
            storeId: 1,
            items:cart.items,
            payment: {
                amount: total,
                method: 'CARD'
            },
        }
        await this.cartRepo.clearCustomerCart(customerId);
        return this.saleRepo.createSale(dto);
    }
}
