import { Request, Response } from "express";
import { IOrderRepository } from "@/domain/repositories/IOrderRepository";
import { errorResponse, successResponse } from "../utils/api-response.utils";
import { GetOrderUseCase } from "@/application/queries/GetOrderUseCase";
import { ListOrdersUserCase } from "@/application/queries/ListOrdersUserCase";

export class QueryController {
    private readonly getOrderUseCase: GetOrderUseCase;
    private readonly listOrdersUseCase: ListOrdersUserCase;
    constructor(private readonly orderRepository: IOrderRepository) { 
        this.getOrderUseCase = new GetOrderUseCase(orderRepository);
        this.listOrdersUseCase = new ListOrdersUserCase(orderRepository);
    }
    getOrderById = async (req: Request<{ id: string }>, res: Response) => {
        const { id } = req.params;
        try {
            const order = await this.getOrderUseCase.execute(id);
            if (!order) {
                return res.status(404).json(errorResponse(req.originalUrl, 'Order not found'));
            }
            return res.status(200).json(successResponse(order, req.originalUrl, 'Order retrieved successfully'));
        } catch (error) {
            return res.status(500).json(errorResponse(req.originalUrl, 'Internal server error', 500, error instanceof Error ? error.message : String(error)));
        }
    };
    getOrders = async (req: Request, res: Response) => {
        const { customerId } = req.query;
        try {
            const orders = await this.listOrdersUseCase.execute(customerId ? Number(customerId) : undefined);
            return res.status(200).json(successResponse(orders, req.originalUrl, 'Orders retrieved successfully'));
        } catch (error) {
            return res.status(500).json(errorResponse(req.originalUrl, 'Internal server error', 500, error instanceof Error ? error.message : String(error)));
        }
    };
}