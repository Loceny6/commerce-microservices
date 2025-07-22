import { IPaymentRepository } from "@/domain/repositories/IPaymentRepository";
import axios from "axios";

export class PaymentApiClient implements IPaymentRepository {
    constructor(private readonly baseUrl: string, private readonly headers: Record<string, string>) {}
    async pay(data: { amount: number; method: string }): Promise<{ paymentId: number }> {
        const response = await axios.post(
            `${this.baseUrl}/payments`, 
            data,
            {
                headers: this.headers,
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
            {}, 
            {
                headers: this.headers,
            }
        );
        if (response.status !== 200) {
            throw new Error(`Refund failed: ${response.statusText}`);
        }
    }
}   