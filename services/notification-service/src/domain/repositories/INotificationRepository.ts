import { Notification } from '../entities/Notification';
export interface INotificationRepository {
    sendNotification(notification: Notification): Promise<void>;
}