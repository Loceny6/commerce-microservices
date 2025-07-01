import { Request, Response } from 'express';
import { PrismaCustomerRepository } from '@/infrastructure/prisma/PrismaCustomerRepository.ts';
import { CreateCustomerUseCase } from '@/application/usecases/CreateCustomerUseCase.ts';
import { errorResponse, successResponse } from '../utils/api-response.utils';
const repo = new PrismaCustomerRepository();
const createCust = new CreateCustomerUseCase(repo);
export const createCustomerController = async (req: Request, res: Response) => {
    try {
        const { email, name, password } = req.body;
        if (!email || !name || !password || !name) {
            return res.status(400).json(errorResponse(req.originalUrl, 'les champs email, name et mot de passe sont requis'))
        }
        const cust = await createCust.execute({ email, name, password });
        return res.status(201).json(successResponse(cust, req.originalUrl));
    } catch (err) {
       return  res.status(500).json(errorResponse(req.originalUrl, 'Erreur création client', 500));
    }
};