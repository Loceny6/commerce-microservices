import { IUserRepository } from '@/domain/repositories/IUserRepository.ts';
import { User } from '@/domain/entities/User.ts';
export class GetUserUseCase {
    constructor(private repo: IUserRepository) {}
    async execute(id: number): Promise<User | null> {
        return this.repo.findById(id);
    }
}