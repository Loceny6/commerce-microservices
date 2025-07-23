/* eslint-disable @typescript-eslint/no-explicit-any */
import { Request, Response } from 'express';
import { errorResponse, successResponse } from '../utils/api-response.utils';
import { IStockRepository } from '@/domain/repositories/IStockRepository';
import { ICartRepository } from '@/domain/repositories/ICartRepository';
import { IPaymentRepository } from '@/domain/repositories/IPaymentRepository';
import { ISaleRepository } from '@/domain/repositories/ISaleRepository';
import { CreateOrderSaga } from '@/application/usecases/CreateOrderUseCase';
import { PrismaSagaLogRepository } from '@/infrastructure/prisma/PrismaSagaLogRepository';


export class SagaController {
    private readonly uc: CreateOrderSaga;
    constructor(private readonly stockRepo: IStockRepository,
        private readonly cartRepo: ICartRepository,
        private readonly paymentRepo: IPaymentRepository,
        private readonly saleRepo: ISaleRepository,
        private readonly sagaRepo: PrismaSagaLogRepository) {
        this.uc = new CreateOrderSaga(
            this.cartRepo,
            this.stockRepo,
            this.paymentRepo,
            this.saleRepo,
            this.sagaRepo
        );
    }
    createOrder = async (req: Request, res: Response) => {
        try {
            const { customerId } = req.body;
            if (!customerId) {
                return res.status(400).json(errorResponse(req.originalUrl, 'Customer ID is required'));
            }
            const result = await this.uc.execute(customerId);
            return res.status(201).json(successResponse(result, req.originalUrl, 'Order created successfully'));
        } catch (error: any) {
            console.error('Error creating order:', error);
            return res.status(500).json(errorResponse(req.originalUrl, 'Internal Server Error', 500, error.message));
        }
    }
}


