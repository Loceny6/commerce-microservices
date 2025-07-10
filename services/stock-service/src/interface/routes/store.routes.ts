import {Router} from 'express';
import {
    getStoreStocksController, getStoreProductStocksController,
} from '@/interface/controllers/stock.controller';

const router = Router();

// Obtenir les stocks d'un magasin
router.get('/:storeId/stocks', async (req, res) => {
    await getStoreStocksController(req, res)
});
router.get('/:storeId/products/:productId/stock', async (req, res) => {
    await getStoreProductStocksController(req, res)
});

export default router;