/* eslint-disable @typescript-eslint/no-explicit-any */
import { Request, Response } from 'express';
import { CreatePaymentUseCase } from '@/application/usecases/CreatePaymentUseCase';
import { errorResponse, successResponse } from '../utils/api-response.utils';
import { IPaymentRepository } from '@/domain/repositories/IPaymentRepository';
import { toPaymentDTO } from '../mappers/payment.mapper';
import { RefundPaymentUseCase } from '@/application/usecases/RefundPaymentUseCase';

export class PaymentController {
    private readonly createUC: CreatePaymentUseCase;
    private readonly refundUC: RefundPaymentUseCase;
    constructor(private readonly repo: IPaymentRepository) {
        this.createUC = new CreatePaymentUseCase(repo);
        this.refundUC = new RefundPaymentUseCase(repo);
    }
    createPayment = async (req: Request, res: Response) => {
        try {
            const { amount, method } = req.body;
            if (!amount || !method) {
                return res.status(400).json(errorResponse(req.originalUrl, 'le montant et la méthode de paiement sont requis', 400));
            }
            const payment = await this.createUC.execute(amount, method);
            return res.status(201).json(successResponse(toPaymentDTO(payment), req.originalUrl, 'Paiement créé avec succès'));
        }
        catch (err: any) {
            return res.status(500).json(errorResponse(req.originalUrl, 'Erreur serveur lors de la création du paiement', 500, err.message));
        }
    }

    refundPayment = async (req: Request, res: Response) => {
        try {
            const paymentId = parseInt(req.params.paymentId, 10);
            if (isNaN(paymentId)) {
                return res.status(400).json(errorResponse(req.originalUrl, 'ID de paiement invalide', 400));
            }
            const payment = await this.refundUC.execute(paymentId);
            return res.status(200).json(successResponse(toPaymentDTO(payment), req.originalUrl, 'Paiement remboursé avec succès'));
        } catch (err: any) {
            return res.status(500).json(errorResponse(req.originalUrl, 'Erreur serveur lors du remboursement du paiement', 500, err.message));
        }
    }
}