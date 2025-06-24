/* eslint-disable @typescript-eslint/no-explicit-any */

import { Request, Response } from 'express'
import { updateStore } from '@/application/store/update-store'
import { PrismaStoreRepository } from '@/infrastructure/prisma/prisma-store.repository.ts'
import { errorResponse, successResponse } from '../utils/api-response.utils'
import {buildPaginationMeta} from "@/interfaces/http/utils/pagination";
import {getStoresPerformance} from "@/application/store/get-store-performance.ts";
import {getStoreStocksByStoreId} from "@/application/store/get-store-stocks.ts";

const repo = new PrismaStoreRepository()

export async function updateStoreController(req: Request, res: Response) {
  const storeId = parseInt(req.params.storeId)
    const path = req.originalUrl;
  if (isNaN(storeId)) return res.status(400).json(errorResponse(path, "L'id doit être un entier", 400, "ID invalid"))

  const { name, adresse, type } = req.body

  try {
    const updated = await updateStore({ storeId, name, adresse, type }, repo)
    return res.status(200).json(successResponse(updated, path, "Le magasin est mis à jour avec succès"))
  } catch (err: any) {
    return res.status(500).json(errorResponse(path, "Erreur serveur", 5000, err.message))
  }
}
export async function getStoreStocksController(req: Request, res: Response) {
  const storeId = parseInt(req.params.storeId)
  const path = req.originalUrl

  const currentPage = parseInt(req.query.page as string) || 1
  const itemsByPage = parseInt(req.query.size as string) || 10
  const skip = (currentPage - 1) * itemsByPage

  if (isNaN(storeId)) {
    return res.status(400).json(errorResponse(path, "L'identifiant du magasin est invalide.", 400))
  }
  try {
    const {totalItems, data} = await getStoreStocksByStoreId(storeId, skip, itemsByPage, repo)
    if (!data.length) {
      return res.status(404).json(errorResponse(path, 'Aucun stock trouvé pour ce magasin.', 404))
    }
    const pagination = buildPaginationMeta(currentPage, itemsByPage, totalItems)

    return res.status(200).json(successResponse(data, path, 'Stock récupéré avec succès', pagination),)
  } catch (error: any) {
    return res.status(500).json(errorResponse(path, 'Erreur serveur', 500, error.message))
  }
}


export async function getStoresPerformanceController(req: Request, res: Response){
  const currentPage = parseInt(req.query.page as string) || 1
  const itemsByPage = parseInt(req.query.size as string) || 10
  const skip = (currentPage - 1) * itemsByPage
  const path = req.originalUrl
  try {
    const {totalItems, performances} = await getStoresPerformance(skip, itemsByPage, repo)

    const pagination = buildPaginationMeta(currentPage, itemsByPage, totalItems)
    return res.status(200).json(
        successResponse(performances, path, 'Performances récupérées', pagination),
    )
  } catch (err: any) {
    return res.status(500).json(errorResponse(path, 'Erreur serveur', 500, err.message))
  }
}