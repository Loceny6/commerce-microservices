export interface IPaymentRepository {
    pay(data: { amount: number; method: string }): Promise<number | null>;
    refund(paymentId: number): Promise<boolean>;
}