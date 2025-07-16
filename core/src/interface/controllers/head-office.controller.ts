/* eslint-disable @typescript-eslint/no-explicit-any */
import { Request, Response } from 'express';
import { CreateHeadOfficeUseCase } from '@/application/usecases/CreateHeadOfficeUseCase';
import { PrismaHeadOfficeRepository } from '@/infrastructure/prisma/PrismaHeadOfficeRepository.ts';
import { errorResponse, successResponse } from '../utils/api-response.utils';

const createHO = new CreateHeadOfficeUseCase(new PrismaHeadOfficeRepository());
export const createHeadOfficeController = async (req: Request, res: Response) => {
    try {
        const { name, adresse } = req.body;
        if (!name || !adresse) {
            return res.status(400).json(errorResponse(req.originalUrl, 'name et adresse sont obligatoire',400))
        }
        const ho = await createHO.execute(name, adresse);
        return res.status(201).json(successResponse(req.originalUrl, ho));
    } catch (err: any) {
       return  res.status(500).json(errorResponse(req.originalUrl, 'Erreur de serveur pendant création de headOffice', 500, err.message));
    }
};