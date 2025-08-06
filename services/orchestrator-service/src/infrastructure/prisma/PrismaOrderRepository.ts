import { IOrderRepository } from '@/domain/repositories/IOrderRepository';
import { prisma } from './prisma-client';
import { OrderReadModel } from '@/domain/entities/OrderReadModel';


export class PrismaOrderRepository implements IOrderRepository {
    async saveOrderReadModel(order: OrderReadModel): Promise<OrderReadModel> {
        const createdOrder = await prisma.orderReadModel.create({
            data: {
                orderId: order.id,
                customerId: order.customerId,
                status: order.status,
                total: order.total,
                createdAt: order.createdAt,
                updatedAt: order.updatedAt
            }
        });
        return new OrderReadModel(
            createdOrder.orderId,
            createdOrder.customerId,
            createdOrder.status,
            createdOrder.total,
            createdOrder.createdAt,
            createdOrder.updatedAt
        );
    }
    async getOrderById(id: string): Promise<OrderReadModel | null> {
        const order = await prisma.orderReadModel.findUnique({
            where: { orderId: id }
        });
        if (!order) return null;
        return new OrderReadModel(
            order.orderId,
            order.customerId,
            order.status,
            order.total,
            order.createdAt,
            order.updatedAt
        );
    }
    async getOrdersByCustomerId(customerId: number): Promise<OrderReadModel[]> {
        const orders = await prisma.orderReadModel.findMany({
            where: { customerId: customerId }
        });
        return orders.map(order => new OrderReadModel(
            order.orderId,
            order.customerId,
            order.status,
            order.total,
            order.createdAt,
            order.updatedAt
        ));
    }
    async getAllOrders(): Promise<OrderReadModel[]> {
        const orders = await prisma.orderReadModel.findMany();
        return orders.map(order => new OrderReadModel(
            order.orderId,
            order.customerId,
            order.status,
            order.total,
            order.createdAt,
            order.updatedAt
        ));
    }
    async updateOrder(id: string, order: Partial<OrderReadModel>): Promise<OrderReadModel | null> {
        const updatedOrder = await prisma.orderReadModel.update({
            where: { orderId: id },
            data: { ...order && { status: order.status, updatedAt: new Date() } }
        });
        if (!updatedOrder) return null;
        return new OrderReadModel(
            updatedOrder.orderId,
            updatedOrder.customerId,
            updatedOrder.status,
            updatedOrder.total,
            updatedOrder.createdAt,
            updatedOrder.updatedAt
        );
    }

}
