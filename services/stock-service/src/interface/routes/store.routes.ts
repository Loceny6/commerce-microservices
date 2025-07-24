import { Router } from 'express';
import {
    getStoreStocksController, getStoreProductStocksController,
    updateStockController,
} from '@/interface/controllers/stock.controller';

const router = Router();

// Obtenir les stocks d'un magasin
router.get('/:storeId/stocks', async (req, res) => {
    await getStoreStocksController(req, res)
});

// Obtenir le stock d'un produit d'un magasin
router.get('/:storeId/products/:productId/stock', async (req, res) => {
    await getStoreProductStocksController(req, res)
});

// Mettre à jour un stock existant
router.put('/:storeId/products/:productId', async (req, res) => {
    await updateStockController(req, res)
});

export default router;