import {Router, Request} from 'express'
import {
    // createSaleController,
    getAllSalesController,
    getSalesBetweenDatesController,
} from '@/interface/controllers/sale.controller.ts'
import {cache, invalidateCache} from "@/interface/middlewares/cache.middlware.ts";
import {safeQueryParam} from "@/interface/utils/safeQueryParam.ts";

const saleRoutes = Router()
const addSalesToCache =  (req:Request) => {
    let cacheKey;
    const {start, end} = req.query;
    if (start && end) {
        const startDate = safeQueryParam(req.query.start);
        const endDate = safeQueryParam(req.query.end);
        cacheKey = `sales:${startDate}:${endDate}`
    } else {
        const page = safeQueryParam(req.query.page) ?? 1;
        const size = safeQueryParam(req.query.size) ?? 10;
        cacheKey = `sales:${page}:${size}`;
    }
    return cacheKey
}

saleRoutes.get('/', cache((req) => {
   return addSalesToCache(req)
}, 120), async (req, res) => {
    const {start, end} = req.query;
    if (start && end) {
        await getSalesBetweenDatesController(req, res)
    } else {
        await getAllSalesController(req, res)
    }
})

saleRoutes.post('/', async (req, res) => {
    await invalidateCache('sales', req, res)
    // await createSaleController(req, res)
})

export default saleRoutes;
