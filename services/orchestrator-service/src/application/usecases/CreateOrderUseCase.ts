/* eslint-disable @typescript-eslint/no-explicit-any */
import { EventType } from "@/domain/entities/OrderState";
import { NATS_SUBJECTS } from "@/infrastructure/nats/events";
import { SaleDTO } from "@/interface/dtos/sale.dto";
import { IOrderPubSub } from "@/domain/repositories/IOrderPubSub";
import { ICartRepository } from "@/domain/repositories/ICartRepository";
import { Event } from "@/interface/types/events";

export class CreateOrderUserCase {
    constructor(
        private readonly cartRepository: ICartRepository,
        private readonly orderPubSub: IOrderPubSub
    ) { }
    async execute(customerId: number): Promise<void> {
        try {
            const cart = await this.cartRepository.getCartByCustomerId(customerId);
            // Vérification du panier
            if (!cart || cart?.items.length === 0) {
                throw new Error("Cart is empty or does not exist");
            }
            // Publier l'événement COMMANDE_CREE sur NATS
            const totalAmount = cart.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
            const commandeEvent: Event<SaleDTO> = {
                aggregateId: `CMD-${Date.now()}-${customerId}`,
                type: EventType.OrderCreated,
                sujet: NATS_SUBJECTS.COMMANDE_CREE,
                success: true,
                service: 'orchestrator',
                timestamp: new Date().toISOString(),
                payload: {
                    userId: customerId,
                    storeId: 1,
                    userType: 'CUSTOMER',
                    items: cart.items.map(item => ({
                        productId: item.productId,
                        quantity: item.quantity,
                        unitPrice: item.unitPrice
                    })),
                    payment: {
                        amount: totalAmount,
                        method: 'CARD',
                    },
                    createdAt: new Date()
                }
            };
            this.orderPubSub.publishOrderCreated(commandeEvent);
        } catch (error: any) {
            throw new Error(`Order creation failed: ${error.message}`);
        }
    }
}
