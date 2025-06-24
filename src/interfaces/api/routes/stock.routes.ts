import express, { Request, Response } from 'express'
import { getStoreStocksController } from '../controllers/stock.controller'

const router = express.Router()

router.get('/:storeId/stock', async (req: Request, res: Response) => {
    await getStoreStocksController(req, res)
})

export default router
