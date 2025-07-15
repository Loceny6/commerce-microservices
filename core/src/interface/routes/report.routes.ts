import { Router } from "express";
import { generateSalesReportController } from "../controllers/report.controller";
import {cache} from "../middlewares/cache.middlware";
import {safeQueryParam} from "../utils/safeQueryParam";
import {logger} from "@/shared/logger.ts";

const router = Router();
router.get('/sales', cache((req) => {
    const start = safeQueryParam(req.query.start);
    const end = safeQueryParam(req.query.end);
    logger.info("caheche sales");
    console.log("start", start);
    return `report:sales:${start}:${end}`;
}, 120), async (req, res) => {
    logger.info("no caheche sales");
    console.log("no caheche sales");
    await generateSalesReportController(req, res)
})

export default router