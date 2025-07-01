import {CreateCustomerUseCase} from '@/application/usecases/CreateCustomerUseCase';
import {ICustomerRepository} from '@/domain/repositories/ICustomerRepository';
import {Customer} from '@/domain/entities/Customer';

describe('CreateCustomerUseCase', () => {
    const mockRepo: Partial<ICustomerRepository> = {
        create: jest
            .fn()
            .mockResolvedValue(new Customer(1, 'test@example.com', 'Test User', 'hashedpwd', new Date(), new Date())),
    };
    const uc = new CreateCustomerUseCase(mockRepo as ICustomerRepository);

    it('should create a customer and return it', async () => {
        const input = {email: 'test@example.com', name: 'Test User', password: 'plainpwd'};
        const result = await uc.execute(input);
        expect(mockRepo.create).toHaveBeenCalledWith({
            "email": input.email,
            "name": input.name,
            "password": input.password
        });
        expect(result).toBeInstanceOf(Customer);
        expect(result.id).toBe(1);
        expect(result.email).toBe('test@example.com');
    });
});