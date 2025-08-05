import { OrderReadModel } from "../entities/OrderReadModel";

export interface IOrderRepository {
    saveOrderReadModel(order: OrderReadModel): Promise<OrderReadModel>;
    getOrderById(id: string): Promise<OrderReadModel | null>;
    getOrdersByCustomerId(customerId: number): Promise<OrderReadModel[]>;
    getAllOrders(): Promise<OrderReadModel[]>;
    updateOrder(id: string, order: Partial<OrderReadModel>): Promise<OrderReadModel | null>;
}