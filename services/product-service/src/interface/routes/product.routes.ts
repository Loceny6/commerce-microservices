import {Router} from 'express'
import {
    createProduct,
    getAllProducts,
    getProductByIdController,
    updateProduct
} from '@/interface/controllers/product.controller'
import {cache, invalidateCache} from "@/interface/middlewares/cache.middlware.ts";
import {safeQueryParam} from "@/interface/utils/safeQueryParam.ts";

const productRoutes = Router()
const PRODUCT_PREFIX = 'products';
productRoutes.get('/', cache((req => {
    const page = safeQueryParam(req.query.page) ?? 1;
    const size = safeQueryParam(req.query.size) ?? 10;
    return `${PRODUCT_PREFIX}:${page}:${size}`;
}), 120), async (req, res) => {
    await getAllProducts(req, res)
})
productRoutes.post('/', async (req, res) => {
    await invalidateCache(PRODUCT_PREFIX, req, res)
    await createProduct(req, res)
})

productRoutes.put('/:id', async (req, res) => {
    const id = parseInt(req.params.id)
    await invalidateCache(`${PRODUCT_PREFIX}:${id}`, req, res)
    await updateProduct(req, res)
})

productRoutes.get<{ id: string }>('/:id', cache((req => {
    const id = safeQueryParam(req.params.id);
    return `${PRODUCT_PREFIX}:${id}`;
}), 120), async (req, res) => {
    await invalidateCache(PRODUCT_PREFIX, req, res)
    await getProductByIdController(req, res)
})


export default productRoutes;
