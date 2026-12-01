/* eslint-disable @typescript-eslint/no-explicit-any */
import { Request, Response } from 'express';
import { PrismaStockRepository } from '@/infrastructure/prisma/PrismaStockRepository';
import { CreateStockUseCase } from '@/application/usecases/create-stock.usecase';
import { UpdateStockUseCase } from '@/application/usecases/update-stock.usecase';
import { GetStocksByStoreUseCase } from '@/application/usecases/get-store-stock.usecase';
import { errorResponse, successResponse } from '../utils/api-response.utils';
import { buildPagination, getPagination } from "@/interface/utils/pagination";
import { GetStoreProductStockUsecase } from "@/application/usecases/get-store-product-stock.usecase";
import { StoreApiClient } from "@/infrastructure/http/StoreApiClient";
import { ProductApiClient } from "@/infrastructure/http/ProductApiClient";

const repo = new PrismaStockRepository();
const storeClient = new StoreApiClient();
const productClient = new ProductApiClient();
const createStock = new CreateStockUseCase(repo, storeClient, productClient);
const updateStockQty = new UpdateStockUseCase(repo);
const getStocksByStore = new GetStocksByStoreUseCase(repo);
const getStoreProductStock = new GetStoreProductStockUsecase(repo);

export const createStockController = async (req: Request, res: Response) => {
    const path = req.originalUrl
    try {
        const { productId, storeId, quantity } = req.body;
        if (!productId || !storeId || !quantity || quantity <= 0) {
            return res.status(400).json(errorResponse(path, "L'id du produit, du store et la quantité son obligatoire"))
        }

        const stock = await createStock.execute({ productId, storeId, quantity });
        return res.status(201).json(successResponse(stock, path, 'Order crée avec succès'));
    } catch (err: any) {
        return res.status(500).json(errorResponse(path, 'Erreur serveur lors de la création du stock.', 500, err.message));
    }
};

export const updateStockController = async (req: Request<{ storeId: string; productId: string }>, res: Response) => {
    const path = req.originalUrl
    try {
        const productId = parseInt(req.params.productId, 10);
        const storeId = parseInt(req.params.storeId, 10);
        if (isNaN(productId) || isNaN(storeId)) {
            return res.status(400).json(errorResponse(path, "L'id du produit et du magasin sont obligatoires et doivent être des nombres"));
        }
        if (productId <= 0 || storeId <= 0) {
            return res.status(400).json(errorResponse(path, "L'id du produit et du magasin doivent être supérieurs à zéro"));
        }
        if (!req.body.quantity || req.body.quantity <= 0) {
            return res.status(400).json(errorResponse(path, "La quantité est obligatoire et doit être supérieure à zéro"));
        }
        
        const { quantity } = req.body;
        if (!quantity || quantity <= 0) {
            return res.status(400).json(errorResponse(path, "La quantité est obligatoire et doit être supérieure à zéro"))
        }
        if (!storeId) {
            return res.status(400).json(errorResponse(path, "L'id du magasin est obligatoire"))
        }
        if (!productId) {
            return res.status(400).json(errorResponse(path, "L'id du produit est obligatoire"))
        }
        const stock = await updateStockQty.execute({ storeId, productId, quantity });
        return res.status(200).json(successResponse(stock, path, 'Order crée avec succès'));
    } catch (err: any) {
        return res.status(500).json(errorResponse(req.originalUrl, 'Erreur serveur lors de la mise à jour du stock.', 500, err.message));
    }
};

export const getStoreStocksController = async (req: Request<{ storeId: string }>, res: Response) => {
    const storeId = parseInt(req.params.storeId, 10);

    const { page, size, skip } = getPagination(req.query)
    if (isNaN(storeId) || page < 1 || size < 1) {
        return res.status(400).json(errorResponse(req.originalUrl, 'Paramètres invalides.', 400));
    }
    try {
        const result = await getStocksByStore.execute(storeId, size, skip);
        const pagination = buildPagination(page, size, result.totalItems);
        return res.status(200).json(successResponse(result, req.originalUrl, `Quantités du store ${storeId} récupérer avec succès`, pagination));
    } catch (err: any) {
        return res.status(500).json(errorResponse(req.originalUrl, 'Erreur serveur lors de la récupération des stocks.', 500, err.message));
    }
};

export const getStoreProductStocksController = async (req: Request<{ storeId: string; productId: string }>, res: Response) => {
    const storeId = parseInt(req.params.storeId, 10);
    const productId = parseInt(req.params.productId, 10);
    if (isNaN(storeId) || isNaN(productId) || productId <= 0) {
        return res.status(400).json(errorResponse(req.originalUrl, 'Paramètres invalides.', 400));
    }

    try {
        const result = await getStoreProductStock.execute(storeId, productId);
        return res.status(200).json(successResponse(result, req.originalUrl, `Quantités du produit ${productId} pour le store ${storeId} récupérer avec succès`));
    } catch (err: any) {
        return res.status(500).json(errorResponse(req.originalUrl, 'Erreur serveur lors de la récupération du stock.', 500, err.message));
    }
}

export const reserveStockController = async (req: Request<{ storeId: string; productId: string }>, res: Response) => {
    const path = req.originalUrl;
    const storeId = parseInt(req.params.storeId, 10);
    const productId = parseInt(req.params.productId, 10);
    if (isNaN(storeId) || isNaN(productId) || productId <= 0 || storeId <= 0) {
        return res.status(400).json(errorResponse(path, 'L\'id du magasin et du produit doivent être des nombres valides supérieurs à zéro.'));
    }   
    try {
        const { quantity } = req.body;
        if (!quantity || quantity <= 0) {
            return res.status(400).json(errorResponse(path, 'La quantité est obligatoire et doit être supérieure à zéro.'));
        }
        const stock = await repo.reserveStock(storeId, productId, quantity);
        return res.status(200).json(successResponse(stock, path, 'Stock réservé avec succès'));
    } catch (err: any) {
        return res.status(500).json(errorResponse(path, 'Erreur serveur lors de la réservation du stock.', 500, err.message));
    }
};

export const releaseStockController = async (req: Request<{ storeId: string; productId: string }>, res: Response) => {
    const path = req.originalUrl;
    const storeId = parseInt(req.params.storeId, 10);
    const productId = parseInt(req.params.productId, 10);
    if (isNaN(storeId) || isNaN(productId) || productId <= 0 || storeId <= 0) {
        return res.status(400).json(errorResponse(path, 'L\'id du magasin et du produit doivent être des nombres valides supérieurs à zéro.'));
    }   
    try {
        const { quantity } = req.body;
        if (!quantity || quantity <= 0) {
            return res.status(400).json(errorResponse(path, 'La quantité est obligatoire et doit être supérieure à zéro.'));
        }
        const stock = await repo.releaseStock(storeId, productId, quantity);
        return res.status(200).json(successResponse(stock, path, 'Stock libéré avec succès'));
    } catch (err: any) {
        return res.status(500).json(errorResponse(path, 'Erreur serveur lors de la libération du stock.', 500, err.message));
    }
};
