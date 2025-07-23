import {Router} from 'express';
import {
    createStockController,
} from '@/interface/controllers/stock.controller';

const router = Router();


// Créer un stock pour un produit et un magasin
router.post('/', async (req, res) => {
    await createStockController(req, res)
});



export default router;