import { nats } from "@/infrastructure/nats/nats";
import { CommandeEvent, NATS_SUBJECTS, Event, EventType } from "@/interface/types/events";
import { ReserveStockUseCase } from "@/application/usecases/reserve-stock.usecase";
import { logger } from "@/shared/logger";
import { IStockRepository } from "@/domain/repositories/IStockRepository";
import redisClient from "@/infrastructure/redis/redis-client";
import { ReleaseStockUseCase } from "@/application/usecases/release-stock.usecase";

export class StockPubSub {
    constructor(private readonly repo: IStockRepository) { }
    async registerListeners() {
        this.listenCommandeCree();
        this.listenCommandeEchoueEvent();
    }
    private listenCommandeCree() {
        nats.subscribe(NATS_SUBJECTS.COMMANDE_CREE, async (event: Event<CommandeEvent>) => {
            await this.reserveStock(event);
        });
    }
    private listenCommandeEchoueEvent() {
        nats.subscribe(NATS_SUBJECTS.COMMANDE_ECHOUEE, async (event: Event<CommandeEvent>) => {
            await this.releaseStock(event);
        });
    }

    private async reserveStock(event: Event<CommandeEvent>) {
        const reserveKey = `stock:reserved:${event.aggregateId}`;
        if (await redisClient.exists(reserveKey)) {
            logger.info(`Stock déjà réservé pour la commande ${event.aggregateId}, ignoré.`);
            return;
        }
        const storeId = event.payload.storeId || 1;
        try {
            const reserveStock = new ReserveStockUseCase(this.repo);
            await Promise.all(
                event.payload.items.map(item =>
                    reserveStock.execute(storeId, Number(item.productId), item.quantity)
                )
            );
            await redisClient.set(reserveKey, "1", { EX: 3600 });
            await nats.publish(NATS_SUBJECTS.STOCK_RESERVE, {
                id: crypto.randomUUID(),
                aggregateId: event.aggregateId,
                sujet: NATS_SUBJECTS.STOCK_RESERVE,
                type: EventType.StockReserved,
                service: "stock-service",
                payload: event.payload,
                timestamp: new Date().toISOString(),
                success: true,
            });
            logger.info(`[StockService] Stock réservé pour commande: ${event.aggregateId}`);
        } catch (err: any) {
            await nats.publish(NATS_SUBJECTS.STOCK_RESERVATION_ECHOUEE, {
                id: crypto.randomUUID(),
                payload: event.payload,
                aggregateId: event.aggregateId,
                sujet: NATS_SUBJECTS.STOCK_RESERVATION_ECHOUEE,
                type: EventType.StockReservationFailed,
                service: "stock-service",
                timestamp: new Date().toISOString(),
                success: false,
                reason: err.message,
            });
            logger.error(`[StockService] Échec réservation: ${err.message}`);
        }
    }

    async releaseStock(event: Event<CommandeEvent>) {
        const releaseKey = `stock:released:${event.aggregateId}`;
        if (await redisClient.exists(releaseKey)) {
            logger.info(`Stock déjà libéré pour la commande ${event.aggregateId}, ignoré.`);
            return;
        }
        const storeId = event.payload.storeId || 1;
        try {
            const releaseStock = new ReleaseStockUseCase(this.repo);
            await Promise.all(
                event.payload.items.map(item =>
                    releaseStock.execute(storeId, Number(item.productId), item.quantity)
                )
            );
            await redisClient.set(releaseKey, "1", { EX: 3600 });
            await nats.publish(NATS_SUBJECTS.STOCK_LIBERE, {
                id: crypto.randomUUID(),
                payload: event.payload,
                aggregateId: event.aggregateId,
                sujet: NATS_SUBJECTS.STOCK_LIBERE,
                type: EventType.StockReleased,
                service: "stock-service",
                timestamp: new Date().toISOString(),
                success: true,
            });
            logger.info(`[StockService] Stock libéré pour commande: ${event.aggregateId}`);
        } catch (err: any) {
            await nats.publish(NATS_SUBJECTS.STOCK_LIBERATION_ECHOUEE, {
                id: crypto.randomUUID(),
                payload: event.payload,
                aggregateId: event.aggregateId,
                sujet: NATS_SUBJECTS.STOCK_LIBERATION_ECHOUEE,
                type: EventType.StockReleaseFailed,
                service: "stock-service",
                timestamp: new Date().toISOString(),
                success: false,
                reason: err.message,
            });
            logger.error(`[StockService] Échec libération: ${err.message}`);
        }
    }
}
