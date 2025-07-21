import { Payment } from "../entities/Payment";
export interface IPaymentRepository {
    create(amount:number, method : string): Promise<Payment>;
    refund(paymentId: number): Promise<Payment>;
    findById(paymentId: number): Promise<Payment | null>;
}