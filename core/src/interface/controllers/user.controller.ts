/* eslint-disable @typescript-eslint/no-explicit-any */
import {Request, Response} from 'express';
import {CreateUserUseCase} from '@/application/usecases/CreateUserUseCase.ts';
import {GetUserUseCase} from '@/application/usecases/GetUserUseCase.ts';
import {PrismaUserRepository} from '@/infrastructure/prisma/PrismaUserRepository.ts';
import {errorResponse, successResponse} from '../utils/api-response.utils';

const userRepo = new PrismaUserRepository();
const createUser = new CreateUserUseCase(userRepo);
const getUser = new GetUserUseCase(userRepo);

export const createUserController = async (req: Request, res: Response) => {
    try {
        const {firstName, lastName, email, password, role, storeId, headOfficeId} = req.body;
        const user = await createUser.execute({
            id: null,
            firstName,
            lastName,
            email,
            password,
            role,
            storeId,
            headOfficeId
        });
        if (!firstName || !lastName || !email || !password || !role || !storeId || !headOfficeId) {
            return res.status(400).json(errorResponse(req.originalUrl, 'firstName, lastName, email, password, role, storeId, headOfficeId sont requis', 400));
        }
        return res.status(201).json(successResponse(req.originalUrl, user));
    } catch (err: any) {
        return res.status(500).json(errorResponse(req.originalUrl, 'Erreur serveur : création user', 500, err.message));
    }
};

export const getUserController = async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json(errorResponse(req.originalUrl, 'ID invalide', 400));
    try {
        const user = await getUser.execute(id);
        if (!user) return res.status(404).json(errorResponse(req.originalUrl, 'User non trouvé', 404));
        return res.status(200).json(successResponse(req.originalUrl, user));
    } catch (err: any) {
        return res.status(500).json(errorResponse(req.originalUrl, 'Erreur serveur : getUSer', 500, err.message));
    }
};