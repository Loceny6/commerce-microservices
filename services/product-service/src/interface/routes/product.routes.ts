// interfaces/routes/product.routes.ts
import {Router} from 'express'
import {getAllProducts} from '@/interface/controllers/product.controller'

const productRoutes = Router()
productRoutes.get('/', async (req, res) => {
    await getAllProducts(req, res)
})
export default productRoutes;
