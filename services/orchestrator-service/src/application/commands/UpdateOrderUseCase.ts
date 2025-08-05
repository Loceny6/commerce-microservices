import { OrderReadModel } from "@/domain/entities/OrderReadModel";
import { IOrderRepository } from "@/domain/repositories/IOrderRepository";

export class UpdateOrderUseCase {
    constructor(private readonly orderRepository: IOrderRepository) { }

    async execute(orderId: string, orderData: Partial<OrderReadModel>): Promise<OrderReadModel | null> {
        if (!orderId) {
            throw new Error("Order ID is required");
        }
        if (!orderData || Object.keys(orderData).length === 0) {
            throw new Error("Order data is required for update");
        }
        return this.orderRepository.updateOrder(orderId, orderData);
    }
}