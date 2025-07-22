import { Router } from "express";
import { SagaController } from "../controllers/SagaController";

export function sagaRouter(controller: SagaController): Router {
    const router = Router();
    router.post('/', controller.createOrder);
    return router;
}
