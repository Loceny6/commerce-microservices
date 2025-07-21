import { Payment } from "@/domain/entities/Payment";
import { PaymentDTO } from "../dtos/payement.dto";
export const toPaymentDTO = (payment: Payment): PaymentDTO => ({
    id: payment.id,
    amount: payment.amount,
    method: payment.method,
    refunded: payment.refunded,
    createdAt: payment.createdAt.toISOString()
});
