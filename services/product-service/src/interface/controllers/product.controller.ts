import {Request, Response} from 'express'
import {PrismaProductRepository} from '@/infrastructure/prisma/prisma-product.repository'
import {GetProducts} from '@/application/usecases/get-products.ts'
import {successResponse, errorResponse} from '@/interface/utils/api-response.utils.ts'
import {buildPaginationMeta, getPagination} from "../utils/pagination.ts";

export async function getAllProducts(req: Request, res: Response) {
    const path = req.originalUrl

    try {
        const {page: currentPage, size: itemsByPage, skip} = getPagination(req.query)

        const repo = new PrismaProductRepository()
        const usecase = new GetProducts(repo)
        const {products, totalItems} = await usecase.execute(skip, itemsByPage)
        const pagination = buildPaginationMeta(currentPage, itemsByPage, totalItems)

        return res.status(200).json(successResponse(products, path, "Tous les produits récupérés avec succès", pagination))
    } catch (error: any) {
        console.error('Erreur dans getAllProducts :', error)
        return res.status(500).json(
            errorResponse(path, 'Erreur interne lors de la récupération des produits.')
        )
    }
}
