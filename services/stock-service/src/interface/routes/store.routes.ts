import { Router } from 'express';
import {
    getStoreStocksController, getStoreProductStocksController,
    updateStockController,
    reserveStockController,
    releaseStockController,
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

// Réserver un stock pour un produit dans un magasin
router.put('/:storeId/products/:productId/reserve', async (req, res) => {
    await reserveStockController(req, res)
});

// Libérer un stock pour un produit dans un magasin
router.put('/:storeId/products/:productId/release', async (req, res) => {
    await releaseStockController(req, res)  
});

export default router;