import { nats } from "@/infrastructure/nats/nats";
import { INotificationRepository } from "@/domain/repositories/INotificationRepository";
import { logger } from "@/shared/logger";
import { Notification } from "@/domain/entities/Notification";
import { SendNotificationUseCase } from "@/application/usecases/SendNotificationUseCase";
import { NATS_SUBJECTS, Event, EventType } from "../types/events";
import redisClient from "@/infrastructure/redis/redis-client";
import { eventLatency, eventsConsumed } from "@/shared/metrics";


const NOTIFICATION_SUBJECTS = [
    NATS_SUBJECTS.PAIEMENT_REUSSI,
    NATS_SUBJECTS.PAIEMENT_ECHOUE,
    NATS_SUBJECTS.COMMANDE_CONFIRMEE,
    NATS_SUBJECTS.COMMANDE_ECHOUEE
]

export class NotificationPubSub {
    constructor(private readonly notificationRepository: INotificationRepository) { }

    async registerSubscribers() {
        this.subscribeToEvents();
        logger.info("[NotificationService] Notification PubSub registered subscribers");
    }

    private subscribeToEvents(): void {
        NOTIFICATION_SUBJECTS.forEach((subject) => {
            nats.subscribe(subject, (event: Event) => {
                this.registerMetrics(event.timestamp, subject);
                this.onEventReceived(event);
            });
        });
    }

    private sendNotification(event: Event): Promise<void> {
        const notification = new Notification(
            crypto.randomUUID(),
            event.aggregateId,
            event.payload.userId,
            event.type,
            this.buildMessage(event.type, event.aggregateId),
        );
        const uc = new SendNotificationUseCase(this.notificationRepository);
        return uc.execute(notification);
    }

    private buildMessage(eventType: string, aggregateId: string): string {
        switch (eventType) {
            case EventType.OrderConfirmed:
                return `Votre commande ${aggregateId} a été confirmée.`;
            case EventType.OrderFailed:
                return `Votre commande ${aggregateId} a échoué.`;
            case EventType.PaymentSuccess:
                return `Votre paiement pour la commande ${aggregateId} a été reçu.`;
            case EventType.PaymentFailed:
                return `Votre paiement pour la commande ${aggregateId} a échoué.`;
            default:
                return `Mise à jour pour votre commande ${aggregateId}`;
        }
    }

    async onEventReceived(event: any) {
        const eventKey = `processed:${event.id}`;

        if (await redisClient.exists(eventKey)) {
            logger.info(`Event ${event.id} déjà traité.`);
            return;
        }
        try {
            await this.sendNotification(event);
            await redisClient.set(eventKey, "1");

            logger.info(`Notification sent for event type: ${event.type} with aggregate ID: ${event.aggregateId}`);
            logger.info(`Notification event details: ${JSON.stringify(event)}`);

        } catch (error: any) {
            logger.error(`Erreur lors du traitement de l'événement ${event.id}: ${error.message}`);

        }

    }
        private registerMetrics(eventTime: string, subject: string): void {
        const emittedAt = new Date(eventTime).getTime();
        const consumedAt = Date.now();
        const latencySec = (consumedAt - emittedAt) / 1000;
        eventLatency.observe({ event_type: subject, service: "notification-service" }, latencySec);
        eventsConsumed.inc({ event_type: subject, service: "notification-service" });

    }
}