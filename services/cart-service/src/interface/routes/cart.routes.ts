import {Router} from 'express';
import {
    addToCartController, getCartController,
} from '@/interface/controllers/CartController.ts';

const router = Router();


router.post('/items', async (req, res) => {
    await addToCartController(req, res);
});
router.get('/:customerId', async (req, res) => {
    await getCartController(req, res);
});
export default router;