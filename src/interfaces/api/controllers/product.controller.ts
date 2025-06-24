/* eslint-disable @typescript-eslint/no-explicit-any */
import { Request, Response } from "express";
import { updateProduct } from "@/application/product/update-product";
import { PrismaProductRepository } from "@/infrastructure/prisma/prisma-product.repository.ts";
import {
  successResponse,
  errorResponse,
} from "../utils/api-response.utils";
import {createProduct} from "@/application/product/create-product.ts";

const repo = new PrismaProductRepository();

export async function createProductController(req: Request, res: Response)
{
  const { name, description, category, price } = req.body;
  const path = req.originalUrl;

  if (!name || !price || !description || !category) {
    return res.status(400).json(errorResponse(path, "Tous les champs sont obligatoires", 400));
  }
    try {
        const create = await createProduct({
            name,
            price,
            description,
            category,
        }, repo);
        return res.status(200).json(successResponse(create, path, "Produit ajouté avec succès"));
    } catch (error: any) {
        return res.status(500).json(errorResponse(path, "Erreur serveur", 500, error.message));
    }
}
export async function updateProductController(req: Request, res: Response) {
  const { name, price, description, category } = req.body;
  const path = req.originalUrl;
  const productId = parseInt(req.params.productId);

  if (isNaN(productId)) {
    return res.status(400).json(errorResponse(path, "L'ID du produit est invalide.", 400));
  }

  if (!name && !price && !description && !category) {
    return res.status(400).json(errorResponse(path, "Aucune donnée à mettre à jour.", 400));
  }

  try {
    const updated = await updateProduct({
      productId,
      name,
      price,
      description,
      category,
    }, repo);

    return res.status(200).json(successResponse(updated, path, "Produit mis à jour avec succès"));
  } catch (error: any) {
    if (error.message === 'NOT_FOUND') {
      return res.status(404).json(errorResponse(path, 'Produit introuvable', 404));
    }
    return res.status(500).json(errorResponse(path, "Erreur serveur", 500, error.message));
  }
}


