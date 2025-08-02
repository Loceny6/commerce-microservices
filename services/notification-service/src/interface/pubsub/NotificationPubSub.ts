import { nats } from "@/infrastructure/nats/nats";
import { INotificationRepository } from "@/domain/repositories/INotificationRepository";
import { logger } from "@/shared/logger";
import { Notification } from "@/domain/entities/Notification";
import { SendNotificationUseCase } from "@/application/usecases/SendNotificationUseCase";
import { NATS_SUBJECTS, Event, EventType } from "../types/events";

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
                this.sendNotification(event);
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

}
