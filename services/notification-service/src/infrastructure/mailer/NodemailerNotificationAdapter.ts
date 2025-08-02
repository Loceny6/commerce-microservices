// infrastructure/mailer/NodemailerNotificationAdapter.ts
import nodemailer from "nodemailer";
import { Notification } from "@/domain/entities/Notification";
import { INotificationRepository } from "@/domain/repositories/INotificationRepository";
import dotenv from "dotenv";
dotenv.config();

export class NodemailerNotificationAdapter implements INotificationRepository {
    private readonly transporter = nodemailer.createTransport({
        service: "gmail",
        secure: false,
        auth: {
            user: process.env.USER_EMAIL, // Replace with your email
            pass: process.env.USER_PASS, // Replace with your email password
        },
    });
    async sendNotification(notification: Notification): Promise<void> {
        const mailOptions = {
            from: `"Labo7 Notifications" <${process.env.USER_EMAIL}>`,
            to: `${process.env.USER_EMAIL}`, // Mapper user -> email
            subject: `Notification - ${notification.eventType}`,
            text: notification.message,
            html: `<p>${notification.message}</p>`,
        };
        // Send the email
        await this.transporter.sendMail(mailOptions);
        console.log(`[NotificationService] Email envoyé pour ${notification.aggregateId}`);
    }
}
