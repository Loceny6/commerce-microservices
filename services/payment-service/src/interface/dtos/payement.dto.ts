export interface PaymentDTO {
    id: number;
    amount: number;
    method: 'CASH' | 'CARD';
    refunded: boolean;
    createdAt: string;
}
