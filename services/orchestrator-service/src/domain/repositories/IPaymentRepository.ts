export interface IPaymentRepository {
    pay(data: { amount: number; method: string }): Promise<{ paymentId: number }>;
    refund(paymentId: number): Promise<void>;
}