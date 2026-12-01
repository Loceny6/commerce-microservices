/* eslint-disable @typescript-eslint/no-explicit-any */
import { Request, Response } from 'express';
import { AddToCartUseCase } from '@/application/usecases/AddToCartUseCase';
import { GetCartUseCase } from '@/application/usecases/GetCartUseCase';
import { PrismaCartRepository } from '@/infrastructure/prisma/PrismaCartRepository';
import { errorResponse, successResponse } from '../utils/api-response.utils';
import {ClearCartUseCase} from "@/application/usecases/ClearCartUseCase";

const cartRepo = new PrismaCartRepository();
const addToCart = new AddToCartUseCase(cartRepo);
const getCart = new GetCartUseCase(cartRepo);
const clearCart = new ClearCartUseCase(cartRepo);

export const addToCartController = async (req: Request, res: Response) => {
    try {
        const { customerId, productId, quantity, unitPrice } = req.body;
        if(!customerId || !productId || !quantity) {
            return res.status(400).json(errorResponse(req.originalUrl, 'id client, produit are required'));
        }
        const cart = await addToCart.execute({ customerId, productId, quantity, unitPrice });
        res.status(201).json(successResponse(cart, req.originalUrl, 'Article added successfully' ));
    } catch(err:any) {
        res.status(500).json(errorResponse(req.originalUrl, 'Erreur serveur ajout au panier', 500, err.message));
    }
};

export const getCartController = async (req: Request<{ customerId: string }>, res: Response) => {
    try {
        const customerId = parseInt(req.params.customerId, 10);
        const cart = await getCart.execute(customerId);
        return res.status(200).json(successResponse( cart, req.originalUrl, 'Panier récupéré avec succès'));
    } catch(err:any) {
        return  res.status(500).json(errorResponse(req.originalUrl, 'Erreur récupération panier', 500, err.message));
    }
};
export const clearCartController = async (req: Request<{ customerId: string }>, res: Response) => {
    try {
        const customerId = parseInt(req.params.customerId, 10);
        await clearCart.execute(customerId);
        return res.status(200).json(successResponse( "cart", req.originalUrl, 'Panier supprimé avec succès'));
    } catch(err:any) {
        return  res.status(500).json(errorResponse(req.originalUrl, 'Erreur serveur lors de la suppression panier', 500, err.message));
    }
};