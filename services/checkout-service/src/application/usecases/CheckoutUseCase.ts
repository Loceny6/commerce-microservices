import {ICartRepository} from '@/domain/repositories/ICartRepository';
import {IStockRepository} from '@/domain/repositories/IStockRepository';
import {ISaleRepository} from '@/domain/repositories/ISaleRepository';
import {Cart} from '@/domain/entities/Cart.ts';
import {CreateSaleDTO} from "@/application/dtos/create-sale-dto.ts";
import {UpdateStockDTO} from "@/application/dtos/update-stock-dto.ts";

export class CheckoutUseCase {
    constructor(
        private cartRepo: ICartRepository,
        private stockRepo: IStockRepository,
        private saleRepo: ISaleRepository
    ) {
    }
    async execute(customerId: number): Promise<Cart> {
        const items = await this.cartRepo.getItems(customerId);
        if (items.length === 0) throw new Error('Panier vide');
        let total = 0;
        for (const it of items) {
            const avail = await this.stockRepo.getAvailable(1, it.productId);
            if (avail < it.quantity) {
                throw new Error(`Stock insuffisant pour produit ${it.productId}`);
            }
            total += it.quantity*it.unitPrice;
        }

        const dto: CreateSaleDTO = {
            userId: customerId,
            userType: 'customer',
            storeId: 1,
            items,
            payment: {
                amount: total,
                method: 'CARD'
            },
        }
        await this.cartRepo.clearCart(customerId);

        return this.saleRepo.createSale(dto);
    }
}
