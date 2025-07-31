// listeners/StockListener.ts
import { nats } from "@/infrastructure/nats/nats";
import { CommandeEvent, NATS_SUBJECTS, Event } from "@/infrastructure/nats/events";
import { ReserveStockUseCase } from "@/application/usecases/reserve-stock.usecase";
import { logger } from "@/shared/logger";
import { IStockRepository } from "@/domain/repositories/IStockRepository";


export class StockPubSub {
    constructor(private readonly repo: IStockRepository) { }
    async registerListeners() {
        this.listenCommandeCree();
        this.listenStockLibere();
    }
    private listenCommandeCree() {
        nats.subscribe(NATS_SUBJECTS.COMMANDE_CREE, async (event: Event<CommandeEvent>) => {
            await this.reserveStock(event);
        });
    }
    private listenStockLibere() {
        nats.subscribe(NATS_SUBJECTS.STOCK_LIBERE, async (event: Event<CommandeEvent>) => {
            await this.releaseStock(event);
        });
    }

    private async reserveStock(event: Event<CommandeEvent>) {
        const storeId = event.payload.storeId || 1;
        try {
            const reserveStock = new ReserveStockUseCase(this.repo);
            for (const item of event.payload.items) {
                await reserveStock.execute(storeId, Number(item.productId), item.quantity);
            }
            await nats.publish(NATS_SUBJECTS.STOCK_RESERVE, {
                aggregateId: event.aggregateId,
                sujet: NATS_SUBJECTS.STOCK_RESERVE,
                type: "StockReserved",
                service: "stock-service",
                payload: event.payload,
                timestamp: new Date().toISOString(),
                success: true,
            });
            logger.info("[StockService] Stock réservé pour commande:", event.aggregateId);
        } catch (err: any) {
            await nats.publish(NATS_SUBJECTS.STOCK_RESERVATION_ECHOUEE, {
                aggregateId: event.aggregateId,
                sujet: NATS_SUBJECTS.STOCK_RESERVATION_ECHOUEE,
                type: "StockReservationFailed",
                service: "stock-service",
                timestamp: new Date().toISOString(),
                success: false,
                raison: err.message,
            });
            logger.error("[StockService] Échec réservation:", err);
        }
    }

    async releaseStock(event: Event<CommandeEvent>) {
        const storeId = event.payload.storeId || 1;
        try {
            for (const item of event.payload.items) {
                await this.repo.releaseStock(storeId, Number(item.productId), item.quantity);
            }

            await nats.publish(NATS_SUBJECTS.STOCK_LIBERE, {
                aggregateId: event.aggregateId,
                sujet: NATS_SUBJECTS.STOCK_LIBERE,
                type: "StockReleased",
                service: "stock-service",
                timestamp: new Date().toISOString(),
                success: true,
            });
            logger.info("[StockService] Stock libéré pour commande:", event.aggregateId);
        } catch (err: any) {
            await nats.publish(NATS_SUBJECTS.STOCK_LIBERATION_ECHOUEE, {
                aggregateId: event.aggregateId,
                sujet: NATS_SUBJECTS.STOCK_LIBERATION_ECHOUEE,
                type: "StockReleaseFailed",
                service: "stock-service",
                timestamp: new Date().toISOString(),
                success: false,
                raison: err.message,
            });
            logger.error("[StockService] Échec libération:", err);
        }
    }
}
