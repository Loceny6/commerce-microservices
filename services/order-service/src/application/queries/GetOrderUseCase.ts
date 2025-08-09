import { OrderReadModel } from "@/domain/entities/OrderReadModel";
import { IOrderRepository } from "@/domain/repositories/IOrderRepository";

export class GetOrderUseCase {
    constructor(private readonly orderRepository: IOrderRepository) { }

    async execute(orderId: string): Promise<OrderReadModel | null> {
        if (!orderId) {
            throw new Error("Order ID is required");
        }
        return this.orderRepository.getOrderById(orderId);
    }
}