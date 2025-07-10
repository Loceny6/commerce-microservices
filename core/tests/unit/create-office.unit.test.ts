import { CreateHeadOfficeUseCase } from '@/application/usecases/CreateHeadOfficeUseCase';
import { IHeadOfficeRepository } from '@/domain/repositories/IHeadOfficeRepository';
import { HeadOffice } from '@/domain/entities/HeadOffice';

describe('CreateHeadOfficeUseCase', () => {
    const mockRepo: Partial<IHeadOfficeRepository> = {
        create: jest.fn().mockResolvedValue(new HeadOffice(1, 'HQ', '123 Main St')),
    };
    const uc = new CreateHeadOfficeUseCase(mockRepo as IHeadOfficeRepository);

    it('should create head office', async () => {
        const result = await uc.execute('HQ', '123 Main St');
        expect(mockRepo.create).toHaveBeenCalledWith('HQ', '123 Main St');
        expect(result).toBeInstanceOf(HeadOffice);
        expect(result.id).toBe(1);
    });
});