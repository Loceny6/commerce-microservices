import {Request, Response} from 'express';
import {CreateStoreUseCase} from '@/application/usecases/CreateStoreUseCase.ts';
import {GetStoreUseCase} from '@/application/usecases/GetStoreUseCase.ts';
import {PrismaStoreRepository} from '@/infrastructure/prisma/PrismaStoreRepository.ts';
import {errorResponse, successResponse} from '../utils/api-response.utils';
import {CreateSaleUsecase} from "@/application/usecases/CreateSaleUsecase.ts";
import {SaleApiClient} from "@/infrastructure/http/SaleApiClient.ts";
import {GenerateSalesReport} from "@/application/usecases/GenerateSalesReport.ts";
import {ProductApiClient} from "@/infrastructure/http/ProductApiClient.ts";

const storeRepo = new PrismaStoreRepository();

export const createStoreController = async (req: Request, res: Response) => {
    const createStore = new CreateStoreUseCase(storeRepo);
    try {
        const {name, adresse, type, headOfficeId} = req.body;

        if (!name || !adresse || !type || !headOfficeId) {
            return res.status(400).json(errorResponse(req.originalUrl, 'name, adresse, type, headOfficeId sont requis', 400));
        }
        const store = await createStore.execute({name, adresse, type, headOfficeId});
        return res.status(201).json(successResponse(req.originalUrl, store));
    } catch (err: any) {
        return res.status(500).json(errorResponse(req.originalUrl, 'Erreur serveur', 500, err.message));
    }
};

export const getStoreController = async (req: Request, res: Response) => {
    const getStore = new GetStoreUseCase(storeRepo);
    const id = Number(req.params.id);
    if (isNaN(id)) {
        return res.status(400).json(errorResponse(req.originalUrl, 'ID invalide', 400));
    }
    try {
        const store = await getStore.execute(id);
        if (!store) return res.status(404).json(errorResponse(req.originalUrl, 'Store non trouvé', 404));
        return res.status(200).json(successResponse(req.originalUrl, store));
    } catch (err: any) {
        return res.status(500).json(errorResponse(req.originalUrl, err.message, 500, err.message));
    }
};

export async function createSaleController(req: Request, res: Response) {
    const path = req.originalUrl
    try {
        const {userId, userType, storeId, items, payment} = req.body
        if (!userId || !userType || !storeId || !Array.isArray(items) || items.length === 0 || !payment?.amount || !payment?.method) {
            return res.status(400).json(errorResponse(path, 'Données de vente invalides.', 400))
        }
        const uc = new CreateSaleUsecase(new SaleApiClient)
        const sale = await uc.execute({userId, userType, storeId, items, payment})
        return res.status(201).json(successResponse(path, sale, 'Vente créer avec succès'))
    } catch (err: any) {
        console.error('createSale error:', err)
        return res.status(500).json(errorResponse(path, 'Erreur serveur pendant création de la vente', 500, err.message))
    }
}
