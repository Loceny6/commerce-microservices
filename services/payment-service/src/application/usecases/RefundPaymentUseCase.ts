import { Payment } from '@/domain/entities/Payment';
import { IPaymentRepository } from '@/domain/repositories/IPaymentRepository';

export class RefundPaymentUseCase {
    constructor(private readonly repo: IPaymentRepository) { }
    async execute(payementId: number): Promise<Payment> {
        if (!payementId) {
            throw new Error('L\'ID du paiement est requis');
        }
        if (isNaN(payementId)) {
            throw new Error('ID de paiement invalide');
        }
        const payement = await this.repo.findById(payementId);
        if (!payement) {
            throw new Error('Paiement non trouvé');
        }
        if (payement.refunded) {
            throw new Error('Le paiement a déjà été remboursé');
        }
        if (payement.amount <= 0) {
            throw new Error('Le montant du paiement doit être supérieur à zéro pour un remboursement');
        }

        return this.repo.refund(payementId);
    }
}