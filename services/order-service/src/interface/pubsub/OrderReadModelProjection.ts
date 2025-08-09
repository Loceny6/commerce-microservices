import { IOrderRepository } from "@/domain/repositories/IOrderRepository";
import { SaleDTO } from "../dtos/sale.dto";
import { Event } from "../types/events";
import { OrderReadModel } from "@/domain/entities/OrderReadModel";
import { EventType } from "@/domain/entities/OrderState";
import { logger } from "@/shared/logger";


export class OrderReadModelProjection {

    constructor(private readonly orderRepository: IOrderRepository) { }

    async projectOrderEvent(event: Event<SaleDTO>) {
        const { userId, payment, createdAt } = event.payload!;

        const orderReadModel = new OrderReadModel(
            event.aggregateId,
            userId,
            'PENDING',
            payment.amount,
            createdAt,
            new Date()
        );

        switch (event.type) {
            case EventType.OrderCreated:
                await this.orderRepository.saveOrderReadModel(orderReadModel);
                logger.info(`[OrderReadModelProjection] OrderModel created successfully: ${JSON.stringify(orderReadModel)}`);
                break;
            case EventType.OrderConfirmed: {
                const updatedOrder = await this.orderRepository.updateOrder(event.aggregateId, {
                    status: 'CONFIRMED',
                    updatedAt: new Date()
                });
                if (updatedOrder) {
                    logger.info(`[OrderReadModelProjection] OrderModel updated successfully: ${JSON.stringify(updatedOrder)}`);
                }
            }
                break;
            case EventType.OrderFailed: {
                const updatedOrder = await this.orderRepository.updateOrder(event.aggregateId, {
                    status: 'FAILED',
                    updatedAt: new Date()
                });
                if (updatedOrder) {
                    logger.info(`[OrderReadModelProjection] OrderModel updated successfully: ${JSON.stringify(updatedOrder)}`);
                }
            }
        }
    }
}
