import {ICustomerRepository} from '@/domain/repositories/ICustomerRepository.ts';
import {prisma} from "@/infrastructure/prisma/prisma-client.ts";
import {Customer} from "@/domain/entities/Customer.ts";
import {CreateCustomerDto} from "@/application/dtos/create-customer-dto.ts";


export class PrismaCustomerRepository implements ICustomerRepository {
    async create(data: CreateCustomerDto): Promise<Customer> {
        return await prisma.customer.create({data});
    }

    async findByEmail(email: string): Promise<Customer | null> {
        return prisma.customer.findUnique({where: {email}});
    }
}