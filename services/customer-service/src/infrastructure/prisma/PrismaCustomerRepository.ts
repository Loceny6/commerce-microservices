import {ICustomerRepository} from '@/domain/repositories/ICustomerRepository';
import {prisma} from "@/infrastructure/prisma/prisma-client";
import {Customer} from "@/domain/entities/Customer";
import {CreateCustomerDto} from "@/application/dtos/create-customer-dto";


export class PrismaCustomerRepository implements ICustomerRepository {
    async create(data: CreateCustomerDto): Promise<Customer> {
        return await prisma.customer.create({data});
    }

    async findByEmail(email: string): Promise<Customer | null> {
        return prisma.customer.findUnique({where: {email}});
    }
}