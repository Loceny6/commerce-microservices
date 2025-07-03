import {Router} from 'express';
import {
    addToCartController, getCartController, clearCartController
} from '@/interface/controllers/CartController';

const router = Router();

router.post('/items', async (req, res) => {
    await addToCartController(req, res);
});
router.get('/customers/:customerId/items', async (req, res) => {
    await getCartController(req, res);
});
router.delete('customers/:customerId/clear', async (req, res) => {
    await clearCartController(req, res);
});
export default router;