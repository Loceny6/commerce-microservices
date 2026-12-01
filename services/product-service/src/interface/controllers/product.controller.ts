/* eslint-disable @typescript-eslint/no-explicit-any */
import {Request, Response} from 'express'
import {PrismaProductRepository} from '@/infrastructure/prisma/prisma-product.repository'
import {GetProducts} from '@/application/usecases/get-products'
import {successResponse, errorResponse} from '@/interface/utils/api-response.utils'
import {buildPagination, getPagination} from "../utils/pagination";
import {CreateProduct} from "@/application/usecases/create-product";
import {UpdateProduct} from "@/application/usecases/update-product";
import {GetOneProduct} from "@/application/usecases/get-one-product.ts";

const repo = new PrismaProductRepository()

export async function getAllProducts(req: Request, res: Response) {
    const path = req.originalUrl

    try {
        const {page: currentPage, size: itemsByPage, skip} = getPagination(req.query)
        const usecase = new GetProducts(repo)
        const {products, totalItems} = await usecase.execute(skip, itemsByPage)
        const pagination = buildPagination(currentPage, itemsByPage, totalItems)

        return res.status(200).json(successResponse(products, path, "Tous les produits récupérés avec succès", pagination))
    } catch (error: any) {
        console.error('Erreur dans getAllProducts :', error)
        return res.status(500).json(
            errorResponse(path, 'Erreur interne lors de la récupération des produits.')
        )
    }
}

export async function createProduct(req: Request, res: Response) {
    const path = req.originalUrl
    try {
        const {name, description, category, price} = req.body
        if (!name || price == null) {
            return res
                .status(400)
                .json(errorResponse(path, 'Le nom et le prix sont requis.', 400))
        }

        const usecase = new CreateProduct(repo)
        const product = await usecase.execute({name, description, category, price})

        return res.status(200).json(successResponse(product, path, 'Product créé avec succès'))
    } catch (err: any) {
        return res
            .status(500)
            .json(errorResponse(path, "Erreur serveur lors de la création du produit.", 500, err.message))
    }
}
export async function getProductByIdController(req: Request<{ id: string }>, res: Response) {
    const path = req.originalUrl
    const id = parseInt(req.params.id)
    try {
        if (!id || isNaN(id)) {
            return res
                .status(400)
                .json(errorResponse(path, 'Id manquant ou non definit', 400))
        }

        const usecase = new GetOneProduct(repo)
        const product = await usecase.execute(id)
        return res.status(200).json(successResponse(product, path, 'Product récupérer avec success'))
    } catch (err: any) {
        return res
            .status(500)
            .json(errorResponse(path, "Erreur serveur lors de la récupération du produit.", 500, err.message))
    }
}
export async function updateProduct(req: Request<{ id: string }>, res: Response) {
    const path = req.originalUrl
    try {
        const id = parseInt(req.params.id)
        if (isNaN(id)) {
            return res
                .status(400)
                .json(errorResponse(path, 'ID de produit invalide.', 400))
        }

        const { name, description, category, price } = req.body
        if (
            name === undefined &&
            description === undefined &&
            category === undefined &&
            price === undefined
        ) {
            return res
                .status(400)
                .json(errorResponse(path, 'Au moins un champ à mettre à jour est requis.'))
        }

        const dto = { name, description, category, price }
        const usecase = new UpdateProduct(repo)
        const updated = await usecase.execute(id, dto)
        return res.status(200).json(successResponse(updated, path, `le produit ${id} à été mis à jour avec succès`))
    } catch (err: any) {
        if (err.code === 'P2025') {
            return res
                .status(404)
                .json(errorResponse(path, 'Produit non trouvé.', 404, err.message))
        }
        return res
            .status(500)
            .json(errorResponse(path, "Erreur serveur lors de la mise à jour du produit.", 500, err.message))
    }
}