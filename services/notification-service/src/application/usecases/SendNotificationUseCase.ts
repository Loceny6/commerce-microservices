import { INotificationRepository } from "@/domain/repositories/INotificationRepository";
import { Notification } from "@/domain/entities/Notification";

export class SendNotificationUseCase {
    constructor(private readonly sendNotificationRepository: INotificationRepository) { }

    async execute(notification: Notification): Promise<void> {
        if (!notification?.userId || !notification?.eventType) {
            throw new Error("Invalid notification data");
        }
        await this.sendNotificationRepository.sendNotification(notification);
    }
}