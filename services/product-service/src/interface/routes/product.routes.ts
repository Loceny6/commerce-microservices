// interfaces/routes/sale.routes.ts
import {Router} from 'express'
import {createProduct, getAllProducts, updateProduct} from '@/interface/controllers/product.controller'

const productRoutes = Router()
productRoutes.get('/', async (req, res) => {
    await getAllProducts(req, res)
})
productRoutes.post('/', async (req, res) => {
    await createProduct(req, res)
})
productRoutes.put('/:id', async (req, res) => {
    await updateProduct(req, res)
})
export default productRoutes;
