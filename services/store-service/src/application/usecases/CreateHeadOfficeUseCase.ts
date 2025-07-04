import { IHeadOfficeRepository } from '@/domain/repositories/IHeadOfficeRepository.ts';
import { HeadOffice } from '@/domain/entities/HeadOffice.ts';
export class CreateHeadOfficeUseCase {
    constructor(private repo: IHeadOfficeRepository) {}
    async execute(name: string, adresse: string): Promise<HeadOffice> {
        return this.repo.create(name, adresse);
    }
}