import { Router } from "express";
import { EventStoreController } from "@/interface/controllers/event-store.controller";

export function eventStoreRouter(controller: EventStoreController): Router {
    const router = Router();
    router.get('/:aggregateId/replay', async (req, res) => {
        await controller.replayAggregateController(req, res);
    });
    return router;
}

