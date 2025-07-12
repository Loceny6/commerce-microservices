import {Router} from 'express';
import {checkoutController} from '../controllers/CheckoutController';

const router = Router();
router.post('/', async (req, res) => {
    await checkoutController(req, res)
});
export default router;
