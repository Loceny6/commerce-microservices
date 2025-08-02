import { RefundPaymentUseCase } from '@/application/usecases/RefundPaymentUseCase';
import { IPaymentRepository } from '@/domain/repositories/IAuditRepository';
import { Payment } from '@/domain/entities/AuditEvent';

describe('RefundPaymentUseCase', () => {
    let repoMock: jest.Mocked<IPaymentRepository>;
    let useCase: RefundPaymentUseCase;

    beforeEach(() => {
        repoMock = {
            create: jest.fn(),
            refund: jest.fn(),
            findById: jest.fn(),
        };
        useCase = new RefundPaymentUseCase(repoMock);
    });

    it('should refund an existing payment', async () => {
        const fakePayment = new Payment(1, 49.99, 'CARD', false, new Date());

        repoMock.findById.mockResolvedValue(fakePayment);
        repoMock.refund.mockResolvedValue(fakePayment);

        const result = await useCase.execute(1);

        expect(repoMock.findById).toHaveBeenCalledWith(1);
        expect(repoMock.refund).toHaveBeenCalledWith(1);
        expect(result).toBe(fakePayment);
        expect(result.refunded).toBe(false);
    });

    it('should throw an error if payment not found', async () => {
        repoMock.findById.mockResolvedValue(null);

        await expect(useCase.execute(99)).rejects.toThrow('Paiement non trouvé');
        expect(repoMock.findById).toHaveBeenCalledWith(99);
        expect(repoMock.refund).not.toHaveBeenCalled();
    });
    it('should throw an error if payment already refunded', async () => {
        const fakePayment = new Payment(1, 49.99, 'CARD', true, new Date());

        repoMock.findById.mockResolvedValue(fakePayment);

        await expect(useCase.execute(1)).rejects.toThrow('Le paiement a déjà été remboursé');
        expect(repoMock.findById).toHaveBeenCalledWith(1);
        expect(repoMock.refund).not.toHaveBeenCalled();
    });
    it('should throw an error if payment amount is zero or negative', async () => {
        const fakePayment = new Payment(1, 0, 'CARD', false, new Date());

        repoMock.findById.mockResolvedValue(fakePayment);

        await expect(useCase.execute(1)).rejects.toThrow('Le montant du paiement doit être supérieur à zéro pour un remboursement');
        expect(repoMock.findById).toHaveBeenCalledWith(1);
        expect(repoMock.refund).not.toHaveBeenCalled();
    });

    it('should throw an error if paymentId is not provided', async () => {
        await expect(useCase.execute(null as any)).rejects.toThrow('L\'ID du paiement est requis');
        expect(repoMock.findById).not.toHaveBeenCalled();
        expect(repoMock.refund).not.toHaveBeenCalled();
    });
});
