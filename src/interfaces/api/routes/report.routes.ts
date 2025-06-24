import { Router } from "express";
import { generateSalesReportController } from "../controllers/report.controller";
import {cache} from "../middlewares/cache.middlware.ts";
import {safeQueryParam} from "../utils/safeQueryParam.ts";

const router = Router();
router.get('/sales', cache((req) => {
  const start = safeQueryParam(req.query.start);
  const end = safeQueryParam(req.query.end);
  return `report:sales:${start}:${end}`;
}, 120), async (req, res) => {
  await generateSalesReportController(req, res)
})

export default router