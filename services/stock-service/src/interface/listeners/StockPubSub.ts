import { nats } from "@/infrastructure/nats/nats";
import { CommandeEvent, NATS_SUBJECTS, Event, EventType } from "@/interface/types/events";
import { ReserveStockUseCase } from "@/application/usecases/reserve-stock.usecase";
import { logger } from "@/shared/logger";
import { IStockRepository } from "@/domain/repositories/IStockRepository";
import redisClient from "@/infrastructure/redis/redis-client";
import { ReleaseStockUseCase } from "@/application/usecases/release-stock.usecase";
import { eventLatency, eventsConsumed, eventsEmitted } from "@/shared/metrics";

export class StockPubSub {
    constructor(private readonly repo: IStockRepository) { }
    async registerListeners() {
        this.listenCommandeCree();
        this.listenCommandeEchoueEvent();
    }
    private listenCommandeCree() {
        nats.subscribe(NATS_SUBJECTS.COMMANDE_CREE, async (event: Event<CommandeEvent>) => {
            this.registerMetrics(event.timestamp, NATS_SUBJECTS.COMMANDE_CREE);
            await this.reserveStock(event);
            logger.info(`Stock reserved for order: ${event.aggregateId}`);
            logger.info(event);
        });
    }
    private listenCommandeEchoueEvent() {
        nats.subscribe(NATS_SUBJECTS.COMMANDE_ECHOUEE, async (event: Event<CommandeEvent>) => {
            this.registerMetrics(event.timestamp, NATS_SUBJECTS.COMMANDE_ECHOUEE);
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
            const stockReservedEvent: Event<CommandeEvent> = {
                id: crypto.randomUUID(),
                aggregateId: event.aggregateId,
                sujet: NATS_SUBJECTS.STOCK_RESERVE,
                type: EventType.StockReserved,
                service: "stock-service",
                payload: event.payload,
                timestamp: new Date().toISOString(),
                success: true,
            };
            await nats.publish(NATS_SUBJECTS.STOCK_RESERVE, {
                ...stockReservedEvent,
            });
            eventsEmitted.inc({ event_type: NATS_SUBJECTS.STOCK_RESERVE, service: "stock-service" });
            logger.info(`[StockService] Stock réservé pour commande: ${event.aggregateId}`);
            logger.info(`Event details: ${JSON.stringify(stockReservedEvent)}`);
        } catch (err) {
            const reason = err instanceof Error ? err.message : String(err);
            const stockReservationFailedEvent: Event<CommandeEvent> = {
                id: crypto.randomUUID(),
                payload: event.payload,
                aggregateId: event.aggregateId,
                sujet: NATS_SUBJECTS.STOCK_RESERVATION_ECHOUEE,
                type: EventType.StockReservationFailed,
                service: "stock-service",
                timestamp: new Date().toISOString(),
                success: false,
                reason,
            };
            await nats.publish(NATS_SUBJECTS.STOCK_RESERVATION_ECHOUEE, {
                ...stockReservationFailedEvent
            });
            eventsEmitted.inc({ event_type: NATS_SUBJECTS.STOCK_RESERVATION_ECHOUEE, service: "stock-service" });
            this.registerMetrics(stockReservationFailedEvent.timestamp, NATS_SUBJECTS.STOCK_RESERVATION_ECHOUEE);
            logger.error(`[StockService] Échec réservation: ${reason}`);
            logger.info(stockReservationFailedEvent);
        }
    }

    async releaseStock(event: Event<CommandeEvent>) {
        const releaseKey = `stock:released:${event.aggregateId}`;
        const reserveKey = `stock:reserved:${event.aggregateId}`;

        if (!await redisClient.exists(reserveKey) || await redisClient.exists(releaseKey)) {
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
            const stockReleasedEvent: Event<CommandeEvent> = {
                id: crypto.randomUUID(),
                payload: event.payload,
                aggregateId: event.aggregateId,
                sujet: NATS_SUBJECTS.STOCK_LIBERE,
                type: EventType.StockReleased,
                service: "stock-service",
                timestamp: new Date().toISOString(),
                success: true,
            };
            await nats.publish(NATS_SUBJECTS.STOCK_LIBERE, {
                ...stockReleasedEvent
            });
            eventsEmitted.inc({ event_type: NATS_SUBJECTS.STOCK_LIBERE, service: "stock-service" });
            logger.info(`[StockService] Stock libéré pour commande: ${event.aggregateId}`);
            logger.info(`Event details: ${JSON.stringify(stockReleasedEvent)}`);

        } catch (err) {
            const reason = err instanceof Error ? err.message : String(err);
            const stockReleaseFailedEvent: Event<CommandeEvent> = {
                id: crypto.randomUUID(),
                payload: event.payload,
                aggregateId: event.aggregateId,
                sujet: NATS_SUBJECTS.STOCK_LIBERATION_ECHOUEE,
                type: EventType.StockReleaseFailed,
                service: "stock-service",
                timestamp: new Date().toISOString(),
                success: false,
                reason,
            };
            await nats.publish(NATS_SUBJECTS.STOCK_LIBERATION_ECHOUEE, {
                ...stockReleaseFailedEvent
            });
            eventsEmitted.inc({ event_type: NATS_SUBJECTS.STOCK_LIBERATION_ECHOUEE, service: "stock-service" });
            logger.error(`[StockService] Échec libération: ${reason}`);
            logger.info(event);
        }
    }
    private registerMetrics(eventTime: string, subject: string): void {
        const emittedAt = new Date(eventTime).getTime();
        const consumedAt = Date.now();
        const latencySec = (consumedAt - emittedAt) / 1000;
        eventLatency.observe({ event_type: subject, service: "stock-service" }, latencySec);
        eventsConsumed.inc({ event_type: subject, service: "stock-service" });
    }
}
