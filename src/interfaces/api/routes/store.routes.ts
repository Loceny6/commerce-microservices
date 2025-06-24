import express, {Request, Response} from "express";
import { updateStoreController, getStoreStocksController, getStoresPerformanceController } from "../controllers/store.controller";
import {cache} from "../middlewares/cache.middlware.ts";
import {safeQueryParam} from "../utils/safeQueryParam.ts";

const router = express.Router();
router.put("/stores/:storeId", async (req, res) => {
  await updateStoreController(req, res);
});

router.get('/:storeId/stock', cache((req) => {
      const storeId = safeQueryParam(req.query.storeId);
      return `stores:stock:${storeId}`;
    }, 120),
    async (req: Request, res: Response) => {
      await getStoreStocksController(req, res)
    })
router.get('/performance', async (req: Request, res: Response) => {
  await getStoresPerformanceController(req, res)
})

export default router;
