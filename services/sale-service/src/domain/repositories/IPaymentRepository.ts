export interface IPaymentRepository {
    pay(paymentDetails: {
        amount: number;
        method: 'CASH' | 'CARD';
    }): Promise<number >;
    refund(paymentId: number): Promise<void>;
}