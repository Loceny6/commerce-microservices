import { Payment } from '@/domain/entities/Payment';
import { IPaymentRepository } from '@/domain/repositories/IPaymentRepository';
export class CreatePaymentUseCase {
    constructor(private readonly repo: IPaymentRepository) { }
    async execute(amount: number, method: string): Promise<Payment> {
        if (!amount || !method) {
            throw new Error('Le montant et la méthode de paiement sont requis');
        }
        if (method !== 'CASH' && method !== 'CARD') {
            throw new Error('Méthode de paiement invalide');
        }
        if (amount <= 0) {
            throw new Error('Le montant doit être supérieur à zéro');
        }
        return this.repo.create(amount, method);
    }
}