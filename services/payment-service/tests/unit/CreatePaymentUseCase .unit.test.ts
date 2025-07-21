import { CreatePaymentUseCase } from '@/application/usecases/CreatePaymentUseCase';
import { IPaymentRepository } from '@/domain/repositories/IPaymentRepository';
import { Payment } from '@/domain/entities/Payment';
import { PaymentMethod } from '@prisma/client';

describe('CreatePaymentUseCase', () => {
    let repoMock: jest.Mocked<IPaymentRepository>;
    let useCase: CreatePaymentUseCase;

    beforeEach(() => {
        repoMock = {
            create: jest.fn(),
            refund: jest.fn(),
            findById: jest.fn(),
        };
        useCase = new CreatePaymentUseCase(repoMock);
    });

    it('should call repository.create and return a Payment entity', async () => {
        const amount = 49.99;
        const method: PaymentMethod = 'CASH';

        const fakePayment = new Payment(1, amount, method, false, new Date());
        repoMock.create.mockResolvedValue(fakePayment);

        const result = await useCase.execute(amount, method);

        expect(repoMock.create).toHaveBeenCalledWith(amount, method);
        expect(result).toBe(fakePayment);
        expect(result.amount).toBe(49.99);
        expect(result.method).toBe('CASH');
        expect(result.refunded).toBe(false);
    });
});
