import {GetUserUseCase} from '@/application/usecases/GetUserUseCase';
import {IUserRepository} from '@/domain/repositories/IUserRepository';
import {User} from '@/domain/entities/User';

describe('GetUserUseCase', () => {
    const mockRepo: Partial<IUserRepository> = {
        findById: jest.fn().mockResolvedValue(new User(1, 'John', 'Doe', 'john@example.com', 'pwd', 'EMPLOYEE', null, null)),
    };
    const uc = new GetUserUseCase(mockRepo as IUserRepository);

    it('should return user', async () => {
        const result = await uc.execute(1);
        expect(mockRepo.findById).toHaveBeenCalledWith(1);
        expect(result).toBeInstanceOf(User);
        expect(result?.id).toBe(1);
    });
});