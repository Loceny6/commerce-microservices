import { ICustomerRepository } from '@/domain/repositories/ICustomerRepository.ts';
import { Customer } from '@/domain/entities/Customer.ts';
import {CreateCustomerDto} from "@/application/dtos/create-customer-dto.ts";
export class CreateCustomerUseCase {
    constructor(private readonly repo: ICustomerRepository) {}
    async execute(input: CreateCustomerDto): Promise<Customer> {
        return this.repo.create(input);
    }
}