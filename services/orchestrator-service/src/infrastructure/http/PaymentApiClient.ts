import { IPaymentRepository } from "@/domain/repositories/IPaymentRepository";
import axios from "axios";

export class PaymentApiClient implements IPaymentRepository {
    constructor(private readonly baseUrl: string, private readonly headers: Record<string, string>) { }
    async pay(data: { amount: number; method: string }): Promise<{ paymentId: number }> {
        try {
            const response = await axios.post(
                `${this.baseUrl}/payments`,
                data,
                {
                    headers: this.headers,
                }
            );
            return { paymentId: response.data.data.id };
        } catch (error: any) {
            throw new Error(`Payment failed: ${error.message}`);
        }
    }
    async refund(paymentId: number) {
        try {
            const response = await axios.post(
                `${this.baseUrl}/payments/${paymentId}/refund`,
                {},
                {
                    headers: this.headers,
                }
            );
            return response.data.data;
        } catch (error: any) {
            throw new Error(`Refund failed: ${error.message}`);

        }
    }
}   