import { IOrderRepository } from "@/domain/repositories/IOrderRepository";
import { SaleDTO } from "../dtos/sale.dto";
import { Event } from "../types/events";
import { OrderReadModel } from "@/domain/entities/OrderReadModel";
import { EventType } from "@/domain/entities/OrderState";


export class OrderReadModelProjection {

    constructor(private readonly orderRepository: IOrderRepository) {}

    async projectOrderEvent(event: Event<SaleDTO>) {
        const { userId, payment, createdAt } = event.payload!;

        const orderReadModel = new OrderReadModel(
            event.id,
            userId,
            'PENDING',
            payment.amount,
            createdAt,
            new Date()
        );

        switch (event.type) {
            case EventType.OrderCreated:
                await this.orderRepository.saveOrderReadModel(orderReadModel);
                console.log("[OrderReadModelProjection] OrderModel created successfully:", orderReadModel);
                break;
            case EventType.OrderConfirmed: {
                const updatedOrder = await this.orderRepository.updateOrder(event.id, {
                    status: 'CONFIRMED',
                    updatedAt: new Date()
                });
                if (updatedOrder) {
                    console.log("[OrderReadModelProjection] OrderModel updated successfully:", updatedOrder);
                }
            }
                break;
            case EventType.OrderFailed: {
                const updatedOrder = await this.orderRepository.updateOrder(event.id, {
                    status: 'FAILED',
                    updatedAt: new Date()
                });
                if (updatedOrder) {
                    console.log("[OrderReadModelProjection] OrderModel updated successfully:", updatedOrder);
                }
            }
        }
    }
}
