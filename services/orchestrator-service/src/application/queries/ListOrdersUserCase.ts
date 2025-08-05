import { OrderReadModel } from "@/domain/entities/OrderReadModel";
import { IOrderRepository } from "@/domain/repositories/IOrderRepository";

export class ListOrdersUserCase {
    constructor(private readonly orderRepository: IOrderRepository) { }

    async execute(customerId?: number): Promise<OrderReadModel[]> {
        if (!customerId) {
            return this.orderRepository.getAllOrders();
        }
        return this.orderRepository.getOrdersByCustomerId(customerId);
    }
}