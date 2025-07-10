import { IStoreRepository } from '@/domain/repositories/IStoreRepository.ts';
import { Store } from '@/domain/entities/Store.ts';
export class GetStoreUseCase {
    constructor(private repo: IStoreRepository) {}
    async execute(id: number): Promise<Store | null> {
        return this.repo.findById(id);
    }
}