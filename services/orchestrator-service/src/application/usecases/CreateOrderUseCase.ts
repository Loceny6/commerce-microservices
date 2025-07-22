import { ICartRepository } from "@/domain/repositories/ICartRepository";
import { IPaymentRepository } from "@/domain/repositories/IPaymentRepository";
import { ISaleRepository } from "@/domain/repositories/ISaleRepository";
import { IStockRepository } from "@/domain/repositories/IStockRepository";

export class CreateOrderSaga {
    constructor(
        private readonly cartRepository: ICartRepository,
        private readonly stockRepository: IStockRepository,
        private readonly paymentRepository: IPaymentRepository,
        private readonly saleRepository: ISaleRepository,
    ) { }

    async execute(customerId: number) {
        let paymentId: number | null = null;
        const cart = await this.cartRepository.getCartByCustomerId(customerId);
        if (!cart || cart.items.length === 0) {
            throw new Error("Cart is empty or does not exist");
        }

        for (const item of cart.items) {
            if (!await this.stockRepository.checkStockAvailability(1, item.productId, item.quantity)) {

                throw new Error(`Insufficient stock for product ${item.productId}`);
            }
        }

        if (cart.items.length === 0) {
            throw new Error("Cart is empty");
        }

        try {
            await this.stockRepository.reserve(1,cart.items);
            const totalAmount = cart.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
            const payment = await this.paymentRepository.pay({ amount: totalAmount, method: 'CARD' });
            paymentId = payment.paymentId;

            await this.saleRepository.createSale({
                userId: customerId,
                userType: 'CUSTOMER',
                storeId: 1,
                items: cart.items,
                paymentId,
                createdAt: new Date(),
            });

            return { success: true, status: 'CommandeConfirmée' };
        } catch (error: any) {
            if (paymentId !== null) {
                await this.paymentRepository.refund(paymentId);
            }
            await this.stockRepository.release(1,cart.items);
            return { status: 'CommandeAnnulée', reason: error.message };
        }
    }
}
