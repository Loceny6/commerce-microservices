import { Request, Response } from 'express'
import { PrismaSaleRepository } from '@/infrastructure/prisma/prisma-sale.repository'
import { GetSales } from '@/application/usecases/get-sales'
import { CreateSale } from '@/application/usecases/create-sale'
import { getPagination, buildPagination } from '../utils/pagination'
import {errorResponse, successResponse} from "@/interface/utils/api-response.utils.ts";

export async function getAllSales(req: Request, res: Response) {
    const path = req.originalUrl
    try {
        const { page, size, skip } = getPagination(req.query)
        const repo = new PrismaSaleRepository()
        const uc = new GetSales(repo)
        const { sales, totalItems } = await uc.execute(skip, size)
        const pagination = buildPagination(page, size, totalItems)
        return res.status(200).json(successResponse(sales, path, 'Ventes récupérée avec succès', pagination))
    } catch (err: any) {
        return res.status(500).json(errorResponse(path, 'Erreur serveur lors de la récupération des ventes', 500, err.message))
    }
}
export async function createSale(req: Request, res: Response) {
    const path = req.originalUrl
    try {
        const { userId, userType, storeId, items, payment } = req.body
        if (!userId || !userType || !storeId || !Array.isArray(items) || items.length === 0 || !payment?.amount || !payment?.method) {
            return res.status(400).json(errorResponse(path, 'Données de vente invalides.', 400))
        }
        const repo = new PrismaSaleRepository()
        const uc = new CreateSale(repo)
        const sale = await uc.execute({ userId, userType, storeId, items, payment })
        return res.status(201).json(successResponse(sale, path, 'Vente créer avec succès'))
    } catch (err: any) {
        console.error('createSale error:', err)
        return res.status(500).json(errorResponse(path, 'Erreur serveur pendant création de la vente', 500, err.message))
    }
}
