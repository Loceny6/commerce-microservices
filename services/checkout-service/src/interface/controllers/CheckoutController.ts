/* eslint-disable @typescript-eslint/no-explicit-any*/
import {Request, Response} from 'express';
import {CheckoutUseCase} from '@/application/usecases/CheckoutUseCase';
import {CartApiClient} from '@/infrastructure/http/CartApiClient.ts';
import {StockApiClient} from '@/infrastructure/http/StockApiClient.ts';
import {SaleApiClient} from '@/infrastructure/http/SaleApiClient.ts';
import {errorResponse, successResponse} from '../utils/api-response.utils';

const checkoutUC = new CheckoutUseCase(
    new CartApiClient(),
    new StockApiClient(),
    new SaleApiClient()
);

export const checkoutController = async (req: Request, res: Response) => {
    const {customerId} = req.body
    if (isNaN(customerId)) {
        return res.status(400).json(errorResponse(req.originalUrl, 'ID client invalide', 400));
    }
    try {
        const sale = await checkoutUC.execute(customerId);
        return res.status(201).json(successResponse(sale, req.originalUrl, 'vente finalisé avec succès'));
    } catch (err: any) {
        return res.status(500).json(errorResponse(req.originalUrl, 'Erreur serveur pendant le checkout', 500, err.message));
    }
};
