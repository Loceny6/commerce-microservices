import { Router } from "express";
import { CommandController } from "../controllers/CommandController";

export function commandRouter(controller: CommandController): Router {
    const router = Router();
    router.post('/checkout', controller.createOrder);
    return router;
}
