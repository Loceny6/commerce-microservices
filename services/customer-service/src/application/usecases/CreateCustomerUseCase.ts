import { ICustomerRepository } from '@/domain/repositories/ICustomerRepository';
import { Customer } from '@/domain/entities/Customer';
import {CreateCustomerDto} from "@/application/dtos/create-customer-dto";
export class CreateCustomerUseCase {
    constructor(private readonly repo: ICustomerRepository) {}
    async execute(input: CreateCustomerDto): Promise<Customer> {
        return this.repo.create(input);
    }
}