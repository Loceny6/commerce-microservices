import { IUserRepository } from '@/domain/repositories/IUserRepository.ts';
import { User } from '@/domain/entities/User.ts';
import {CreateUserDTO} from "@/application/dtos/create-user.dto.ts";
export class CreateUserUseCase {
    constructor(private repo: IUserRepository) {}
    async execute(data:CreateUserDTO
    ): Promise<User> {
        return this.repo.create(data);
    }
}