import { IPaymentRepository } from "@/domain/repositories/IPaymentRepository";
import axios from "axios";

const BASE_URL = process.env.BASE_URL;
const KONG_API_KEY = process.env.KONG_API_KEY;
const PAYMENT_API_TOKEN = process.env.PAYMENT_API_TOKEN;
export class PaymentApiClient implements IPaymentRepository {

    async pay(data: { amount: number; method: string }): Promise<number> {
        try {
            const response = await axios.post(
                `${BASE_URL}/payments`,
                data,
                {
                    headers: {
                        apikey: `${KONG_API_KEY}`,
                        Authorization: `Bearer ${PAYMENT_API_TOKEN}`,
                    }
                }
            );
            return response.data.data.id as number;
        } catch (error) {
            throw new Error(`Payment failed: ${error instanceof Error ? error.message : String(error)}`);
        }
    }

    async refund(paymentId: number): Promise<void> {
        const response = await axios.post(
            `${BASE_URL}/payments/${paymentId}/refund`,
            {},
            {
                headers: {
                    apikey: `${KONG_API_KEY}`,
                    Authorization: `Bearer ${PAYMENT_API_TOKEN}`,
                }
            }
        );
        if (response.status !== 200) {
            throw new Error(`Refund failed: ${response.statusText}`);
        }
    }
}   