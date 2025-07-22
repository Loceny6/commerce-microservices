import { IPaymentRepository } from "@/domain/repositories/IPaymentRepository";
import axios from "axios";

export class PaymentApiClient implements IPaymentRepository {
    constructor(private readonly baseUrl: string) {}
    async pay(data: { amount: number; method: string }): Promise<{ paymentId: number }> {
        const response = await axios.post(
            `${this.baseUrl}/payments`, 
            data,
            {
                headers: {
                    'Content-Type': 'application/json',
                    apikey: `${process.env.KONG_API_KEY}`,
                    Authorization: `Bearer ${process.env.PAYMENT_SERVICE_TOKEN}`,
                },
            }
        );
        if (response.status !== 200) {
            throw new Error(`Payment failed: ${response.statusText}`);
        }
        return { paymentId: response.data.data.id }; 
    }

    async refund(paymentId: number): Promise<void> {
        const response = await axios.post(
            `${this.baseUrl}/payments/${paymentId}/refund`,
            {}, // Assuming refund amount is 0 for full refund
            {
                headers: {
                    'Content-Type': 'application/json',
                    apikey: `${process.env.KONG_API_KEY}`,
                    Authorization: `Bearer ${process.env.PAYMENT_SERVICE_TOKEN}`,
                },
            }
        );
        if (response.status !== 200) {
            throw new Error(`Refund failed: ${response.statusText}`);
        }
    }
}   