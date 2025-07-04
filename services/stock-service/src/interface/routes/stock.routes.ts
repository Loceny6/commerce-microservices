import {Router} from 'express';
import {
    createStockController,
    updateStockController,
    getStoreStocksController, getStoreProductStocksController,
} from '@/interface/controllers/stock.controller';

const router = Router();


// Créer un stock pour un produit et un magasin
router.post('/stocks', async (req, res) => {
    await createStockController(req, res)
});

// Mettre à jour un stock existant
router.put('/stocks/:stockId', async (req, res) => {
    await updateStockController(req, res)
});

// Obtenir les stocks d'un magasin
router.get('/stores/:storeId/stocks', async (req, res) => {
    await getStoreStocksController(req, res)
});
router.get('/stores/:storeId/products/:productId/stock', async (req, res) => {
    await getStoreProductStocksController(req, res)
});

export default router;