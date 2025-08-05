/* eslint-disable @typescript-eslint/no-explicit-any */
import { EventType } from "@/domain/entities/OrderState";
import { NATS_SUBJECTS } from "@/infrastructure/nats/events";
import { SaleDTO } from "@/interface/dtos/sale.dto";
import { ICartRepository } from "@/domain/repositories/ICartRepository";
import { Event } from "@/interface/types/events";
import { IOrderRepository } from "@/domain/repositories/IOrderRepository";
import { IOrderPubSub } from "@/domain/repositories/IOrderPubSub";

export class CreateOrderUserCase {
    constructor(
        private readonly cartRepository: ICartRepository,
        private readonly orderRepository: IOrderRepository,
        private readonly orderPubSub: IOrderPubSub,
    ) { }
    async execute(customerId: number) {
        try {
            const cart = await this.cartRepository.getCartByCustomerId(customerId);
            // Vérification du panier
            if (!cart || cart?.items.length === 0) {
                throw new Error("Cart is empty or does not exist");
            }
            // Publier l'événement COMMANDE_CREE sur NATS
            const totalAmount = cart.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
            const commandeEvent: Event<SaleDTO> = {
                id: crypto.randomUUID(),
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

            // Publier l'événement de commande créée
            await this.orderPubSub.publishOrderCreated(commandeEvent);
            console.log("[CreateOrderUserCase] Order created successfully:", commandeEvent);
        } catch (error: any) {
            throw new Error(`Order creation failed: ${error.message}`);
        }
    }
}
