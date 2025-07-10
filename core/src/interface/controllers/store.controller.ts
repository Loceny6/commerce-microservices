import {Request, Response} from 'express';
import {CreateStoreUseCase} from '@/application/usecases/CreateStoreUseCase.ts';
import {GetStoreUseCase} from '@/application/usecases/GetStoreUseCase.ts';
import {PrismaStoreRepository} from '@/infrastructure/prisma/PrismaStoreRepository.ts';
import {errorResponse, successResponse} from '../utils/api-response.utils';

const storeRepo = new PrismaStoreRepository();
const createStore = new CreateStoreUseCase(storeRepo);
const getStore = new GetStoreUseCase(storeRepo);

export const createStoreController = async (req: Request, res: Response) => {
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