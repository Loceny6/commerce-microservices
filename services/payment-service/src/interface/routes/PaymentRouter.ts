// src/interfaces/routes/payment.routes.ts
import { Router } from 'express';
import { PaymentController } from '@/interface/controllers/PaymentController';

export function paymentRouter(controller: PaymentController): Router {
    const router = Router();

    router.post('/', controller.createPayment);
    router.post('/:paymentId/refund', controller.refundPayment);

    return router;
}
