import {IStoreRepository} from '@/domain/repositories/IStoreRepository.ts';
import {Store} from '@/domain/entities/Store.ts';
import {CreateStoreDTO} from "@/application/dtos/create-store.dto.ts";

export class CreateStoreUseCase {
    constructor(private repo: IStoreRepository) {
    }

    async execute(data: CreateStoreDTO): Promise<Store> {
        return this.repo.create(data);
    }
}