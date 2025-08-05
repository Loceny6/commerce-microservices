/* eslint-disable @typescript-eslint/no-explicit-any */
import { Request, Response } from 'express';
import { errorResponse, successResponse } from '../utils/api-response.utils';
import { ICartRepository } from '@/domain/repositories/ICartRepository';
import { CreateOrderUserCase } from '@/application/commands/CreateOrderUseCase';
import { IOrderRepository } from '@/domain/repositories/IOrderRepository';
import { IOrderPubSub } from '@/domain/repositories/IOrderPubSub';


export class CommandController {
    private readonly createOrderUseCase: CreateOrderUserCase;
    constructor(
        private readonly cartRepo: ICartRepository,
        private readonly orderRepository: IOrderRepository,
        private readonly orderPubSub: IOrderPubSub
    ) {
        this.createOrderUseCase = new CreateOrderUserCase(
            this.cartRepo,
            this.orderRepository,
            this.orderPubSub
        );
    }
    createOrder = async (req: Request, res: Response) => {
        try {
            const { customerId } = req.body;
            if (!customerId) {
                return res.status(400).json(errorResponse(req.originalUrl, 'Customer ID is required'));
            }
            const result = await this.createOrderUseCase.execute(customerId);
            return res.status(201).json(successResponse(result, req.originalUrl, 'Order created successfully'));
        } catch (error: any) {
            console.error('Error creating order:', error);
            return res.status(500).json(errorResponse(req.originalUrl, 'Internal Server Error', 500, error.message));
        }
    }

}


