import { IPaymentRepository } from "@/domain/repositories/IPaymentRepository";
import axios from "axios";

const BASEURL = process.env.BASE_URL;
const KONG_API_KEY = process.env.KONG_API_KEY;
const PAYMENT_API_TOKEN = process.env.PAYMENT_API_TOKEN;
export class PaymentApiClient implements IPaymentRepository {

    async pay(data: { amount: number; method: string }): Promise<number> {
        const response = await axios.post(
            `${BASEURL}/payments`,
            data,
            {
                headers: {
                    apikey: `${KONG_API_KEY}`,
                    Authorization: `Bearer ${PAYMENT_API_TOKEN}`,
                }
            }
        );
        if (response.status !== 200) {
            throw new Error(`Payment failed: ${response.statusText}`);
        }
        return response.data.data.id as number;
    }

    async refund(paymentId: number): Promise<void> {
        const response = await axios.post(
            `${BASEURL}/payments/${paymentId}/refund`,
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