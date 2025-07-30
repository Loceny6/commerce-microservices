/* eslint-disable @typescript-eslint/no-explicit-any */
import { IPaymentRepository } from "@/domain/repositories/IPaymentRepository";
import { logger } from "@/shared/logger";
import axios from "axios";

export class PaymentApiClient implements IPaymentRepository {
    constructor(private readonly baseUrl: string, private readonly headers: Record<string, string>) { }
    async pay(data: { amount: number; method: string }): Promise<number | null> {
        try {
            const response = await axios.post(
                `${this.baseUrl}/payments`,
                data,
                {
                    headers: this.headers,
                }
            );
            return response.data.data.id;
        } catch (error: any) {
            logger.error(`Payment failed: ${error.message}`);
            return null;
        }
    }
    async refund(paymentId: number): Promise<boolean> {
        try {
            const response = await axios.post(
                `${this.baseUrl}/payments/${paymentId}/refund`,
                {},
                {
                    headers: this.headers,
                }
            );
            return response.data.success;
        } catch (error: any) {
            logger.error(`Refund failed for payment ${paymentId}: ${error.message}`);
            return false;

        }
    }
}   