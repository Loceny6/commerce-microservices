import {GetStoreUseCase} from '@/application/usecases/GetStoreUseCase';
import {IStoreRepository} from '@/domain/repositories/IStoreRepository';
import {Store} from '@/domain/entities/Store';

describe('GetStoreUseCase', () => {
    const mockRepo: Partial<IStoreRepository> = {
        findById: jest.fn().mockResolvedValue(new Store(1, 'Store1', '456 Elm St', 'REGULAR', 1)),
    };
    const uc = new GetStoreUseCase(mockRepo as IStoreRepository);

    it('should return store', async () => {
        const result = await uc.execute(1);
        expect(mockRepo.findById).toHaveBeenCalledWith(1);
        expect(result).toBeInstanceOf(Store);
        expect(result?.id).toBe(1);
    });
});