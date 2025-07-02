import {Router} from 'express'
import {createSale, getAllSales,} from '@/interface/controllers/sale.controller.ts'

const saleRoutes = Router()
saleRoutes.get('/', async (req, res) => {
    await getAllSales(req, res)
})
saleRoutes.post('/create', async (req, res) => {
    await createSale(req, res)
})
export default saleRoutes;
