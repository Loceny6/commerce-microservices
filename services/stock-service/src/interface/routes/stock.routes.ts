import {Router} from 'express';
import {
    createStockController,
    updateStockController,
} from '@/interface/controllers/stock.controller';

const router = Router();


// Créer un stock pour un produit et un magasin
router.post('/', async (req, res) => {
    await createStockController(req, res)
});

// Mettre à jour un stock existant
router.put('/:stockId', async (req, res) => {
    await updateStockController(req, res)
});

export default router;