import {User} from "@/domain/entities/User.ts";
import {CreateUserDTO} from "@/application/dtos/create-user.dto.ts";
export interface IUserRepository {
    create(
      data:CreateUserDTO
    ): Promise<User>;
    findById(id: number): Promise<User | null>;
}