import {PrismaClient, UserRole} from '@prisma/client';
import {IUserRepository} from '@/domain/repositories/IUserRepository.ts';
import {User} from '@/domain/entities/User.ts';
import {CreateUserDTO} from "@/application/dtos/create-user.dto.ts";

const prisma = new PrismaClient();

export class PrismaUserRepository implements IUserRepository {
    async create(
        data: CreateUserDTO
    ): Promise<User> {
        const rec = await prisma.user.create({
            data: {
                storeId: data.storeId,
                firstName: data.firstName,
                lastName: data.lastName,
                password: data.password,
                role: data.role,
                email: data.email
            }
        });
        return new User(rec.id, rec.firstName, rec.lastName, rec.email, rec.password, rec.role, rec.storeId, rec.headOfficeId);
    }

    async findById(id: number): Promise<User | null> {
        const rec = await prisma.user.findUnique({where: {id}});
        return rec ? new User(rec.id, rec.firstName, rec.lastName, rec.email, rec.password, rec.role, rec.storeId, rec.headOfficeId) : null;
    }
}