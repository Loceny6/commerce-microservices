/* eslint-disable @typescript-eslint/no-explicit-any */
import { Request, Response } from 'express'
import { PrismaSaleRepository } from '@/infrastructure/prisma/prisma-sale.repository'
import { GetSales } from '@/application/usecases/get-sales'
import { CreateSaleUseCase } from '@/application/usecases/create-sale'
import { getPagination, buildPagination } from '../utils/pagination'
import { errorResponse, successResponse } from "@/interface/utils/api-response.utils.ts";
import { GetSalesBetweenDates } from "@/application/usecases/get-sales-between-dates.ts";
import { StockApiClient } from "@/infrastructure/http/StockApiClient.ts";
import { PaymentApiClient } from '@/infrastructure/http/PaymentApiClient'

const repo = new PrismaSaleRepository()
const stockClient = new StockApiClient()
const paymentClient = new PaymentApiClient()

export async function getAllSalesController(req: Request, res: Response) {
    const path = req.originalUrl
    try {
        const { page, size, skip } = getPagination(req.query)
        const uc = new GetSales(repo)
        const { sales, totalItems } = await uc.execute(skip, size)
        const pagination = buildPagination(page, size, totalItems)
        return res.status(200).json(successResponse(sales, path, 'Ventes récupérée avec succès', pagination))
    } catch (err: any) {
        return res.status(500).json(errorResponse(path, 'Erreur serveur lors de la récupération des ventes', 500, err.message))
    }
}

export async function createSaleController(req: Request, res: Response) {
    const path = req.originalUrl
    try {
        const { userId, userType, storeId, items, } = req.body
        if (!userId || !userType || !storeId || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json(errorResponse(path, 'Données de vente invalides.', 400))
        }
        const uc = new CreateSaleUseCase(repo, stockClient, paymentClient)
        const sale = await uc.execute({ userId, userType, storeId, items })
        return res.status(201).json(successResponse(sale, path, 'Vente créer avec succès'))
    } catch (err: any) {
        console.error('createSale error:', err)
        return res.status(500).json(errorResponse(path, 'Erreur serveur pendant création de la vente', 500, err.message))
    }
}

export async function getSalesBetweenDatesController(
    req: Request,
    res: Response
) {
    const path = req.originalUrl;
    const { start, end } = req.query;
    if (!start || !end) {
        return res
            .status(400)
            .json(
                errorResponse(path, "Les paramètres `start` et `end` sont requis.", 400)
            );
    }
    try {
        const startDate = new Date(start as string);
        const endDate = new Date(end as string);
        endDate.setDate(endDate.getDate() + 1);
        endDate.setMilliseconds(endDate.getMilliseconds() - 1);
        const uc = new GetSalesBetweenDates(repo)
        const sales = await uc.execute(startDate, endDate);
        return res
            .status(200)
            .json(successResponse(sales, path, `Stock récupérés entre ${startDate} et ${endDate}`));
    } catch (error: any) {
        return res
            .status(500)
            .json(errorResponse(path, "Erreur serveur lors récupération entre date", 500, error.message));
    }
}