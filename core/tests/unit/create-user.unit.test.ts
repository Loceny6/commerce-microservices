import {CreateUserUseCase} from '@/application/usecases/CreateUserUseCase';
import {IUserRepository} from '@/domain/repositories/IUserRepository';
import {User} from '@/domain/entities/User';

describe('CreateUserUseCase', () => {
    const mockRepo: Partial<IUserRepository> = {
        create: jest.fn().mockResolvedValue(new User(1, 'John', 'Doe', 'john@example.com', 'pwd', 'EMPLOYEE', null, null)),
    };
    const uc = new CreateUserUseCase(mockRepo as IUserRepository);

    it('should create user', async () => {
        const result = await uc.execute({
            id: 1,
            firstName: 'John',
            lastName: 'Doe',
            email: 'john@example.com',
            password: 'pwd',
            role: 'EMPLOYEE',
            storeId: 1,
            headOfficeId: 1
        });
        expect(mockRepo.create).toHaveBeenCalledWith({
            id: 1,
            firstName: 'John',
            lastName: 'Doe',
            email: 'john@example.com',
            password: 'pwd',
            role: 'EMPLOYEE',
            storeId: 1,
            headOfficeId: 1
        });
        expect(result).toBeInstanceOf(User);
        expect(result.id).toBe(1);
    });
});