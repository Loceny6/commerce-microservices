import { Customer } from '../entities/Customer';
import {CreateCustomerDto} from "@/application/dtos/create-customer-dto.ts";
export interface ICustomerRepository {
    create(data:CreateCustomerDto): Promise<Customer>;
    findByEmail(email: string): Promise<Customer | null>;
}