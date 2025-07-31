import {nats} from "@/infrastructure/nats/nats";
import { NATS_SUBJECTS } from "@/infrastructure/nats/events";
import { PrismaStockRepository } from "@/infrastructure/prisma/PrismaStockRepository";
import { ReserveStockUseCase } from "@/application/usecases/reserve-stock.usecase";
import { logger } from "@/shared/logger";

export async function registerNatsListeners() {
    // reserve stock
    nats.subscribe(NATS_SUBJECTS.COMMANDE_CREE, async (event) => {
        logger.info("[NATS][StockService] Commande reçue:", event);
        const storeId = event.storeId || 1;
        try {
            const reserveStock = new ReserveStockUseCase(new PrismaStockRepository());
            for (const item of event.items) {
                await reserveStock.execute(storeId, Number(item.produitId), item.quantite);
            }
            await nats.publish(NATS_SUBJECTS.STOCK_RESERVE, {
                commandeId: event.commandeId,
                success: true
            });
            logger.info("[NATS][StockService] Stock réservé pour commande:", event.commandeId);
        } catch (err: any) {
            await nats.publish(NATS_SUBJECTS.STOCK_RESERVATION_ECHOUEE, {
                commandeId: event.commandeId,
                success: false,
                raison: err.message
            });
            logger.error("[NATS][StockService] Échec de réservation de stock:", err);
        }
    });

    // Release stock
    nats.subscribe(NATS_SUBJECTS.STOCK_LIBERE, async (event) => {
        logger.info("[NATS][StockService] Demande de libération de stock reçue:", event);
        const storeId = event.storeId || 1;
        try {
            for (const item of event.items) {
                await (new PrismaStockRepository()).releaseStock(storeId, Number(item.produitId), item.quantite);
            }
            await nats.publish(NATS_SUBJECTS.STOCK_LIBERE, {
                commandeId: event.commandeId,
                success: true
            });
            logger.info("[NATS][StockService] Stock libéré pour commande:", event.commandeId);
        } catch (err: any) {
            await nats.publish(NATS_SUBJECTS.STOCK_LIBERATION_ECHOUEE, {
                commandeId: event.commandeId,
                success: false,
                raison: err.message
            });
            logger.error("[NATS][StockService] Échec de libération de stock:", err);
        }
    });
}


