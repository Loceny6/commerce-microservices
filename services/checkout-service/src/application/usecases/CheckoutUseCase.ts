import {ICartRepository} from '@/domain/repositories/ICartRepository';
import {IStockRepository} from '@/domain/repositories/IStockRepository';
import {ISaleRepository} from '@/domain/repositories/ISaleRepository';
import {Sale} from '@/domain/entities/Sale';
import {CreateSaleDTO} from "@/application/dtos/create-sale-dto.ts";
import {Payment} from "@/domain/entities/Payment.ts";
import {UpdateStockDTO} from "@/application/dtos/update-stock-dto.ts";

export class CheckoutUseCase {
    constructor(
        private cartRepo: ICartRepository,
        private stockRepo: IStockRepository,
        private saleRepo: ISaleRepository
    ) {
    }
    async execute(customerId: number): Promise<Sale> {
        // 1. Récupère les items du panier
        const items = await this.cartRepo.getItems(customerId);
        if (items.length === 0) throw new Error('Panier vide');

        // 2. Vérifie et décrémente le stock
        let total = 0;
        for (const it of items) {
            const avail = await this.stockRepo.getAvailable(it.productId);
            if (avail < it.quantity) {
                throw new Error(`Stock insuffisant pour produit ${it.productId}`);
            }
            const dto: UpdateStockDTO = {
                storeId: 0,
                productId: it.productId,
                quantity: it.quantity,
            }
            await this.stockRepo.updateStock(dto);
            total += it.totalPrice;
        }

        // 3. Monte l’entité Sale (orderId = timestamp pour l’exemple)
        const dto: CreateSaleDTO = {
            userId: Date.now(),
            userType: 'customer',
            storeId: 0,
            items,
            payment: {
                amount: total,
                method: 'CARD'
            },
        }
        // 4. Vide le panier
        await this.cartRepo.clearCart(customerId);

        // 5. Appelle le Sale-Service pour finaliser la vente
        return this.saleRepo.createSale(dto);
    }
}
