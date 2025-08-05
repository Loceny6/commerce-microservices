import { Router } from "express";
import { QueryController } from "../controllers/QueryController";
export function queryRouter(controller: QueryController): Router {
    const router = Router();
    router.get('/:id', controller.getOrderById);
    router.get('/', controller.getOrders);
    return router;
}
