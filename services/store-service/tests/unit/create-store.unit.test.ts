import { CreateStoreUseCase } from '@/application/usecases/CreateStoreUseCase';
import { IStoreRepository } from '@/domain/repositories/IStoreRepository';
import { Store } from '@/domain/entities/Store';

describe('CreateStoreUseCase', () => {
    const mockRepo: Partial<IStoreRepository> = {
        create: jest.fn().mockResolvedValue(new Store(1, 'Store1', '456 Elm St', 'REGULAR', 1)),
    };
    const uc = new CreateStoreUseCase(mockRepo as IStoreRepository);

    it('should create store', async () => {
        const result = await uc.execute({name:'Store1', adresse:'456 Elm St', type:'REGULAR', headOfficeId:1});
        expect(mockRepo.create).toHaveBeenCalledWith({name:'Store1', adresse:'456 Elm St', type:'REGULAR', headOfficeId:1});
        expect(result).toBeInstanceOf(Store);
        expect(result.id).toBe(1);
    });
});