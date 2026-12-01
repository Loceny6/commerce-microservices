import {Router} from 'express';
import {
    addToCartController, getCartController, clearCartController
} from '@/interface/controllers/CartController';
import {safeQueryParam} from "@/interface/utils/safeQueryParam";
import {cache, invalidateCache} from "@/interface/middlewares/cache.middlware";

const router = Router();
const CART_PREFIX = 'cart';
router.post('/items',  async (req, res) => {
    await invalidateCache(CART_PREFIX, req, res)
    await addToCartController(req, res);
});
router.get<{ customerId: string }>('/customer/:customerId/items',cache((req) => {
    const customerId = safeQueryParam(req.params.customerId);
    return `${CART_PREFIX}:${customerId}`;
}, 120), async (req, res) => {
    await getCartController(req, res);
});
router.delete('/customer/:customerId/clear', async (req, res) => {
    await invalidateCache(CART_PREFIX, req, res)
    await clearCartController(req, res);
});
export default router;