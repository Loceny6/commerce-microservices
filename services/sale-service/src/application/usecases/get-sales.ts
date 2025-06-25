
import { ISaleRepository } from '@/domain/repositories/sale.repository'
import {ListSalesResult} from "@/application/dtos/sale.dtos.ts";


export class GetSales {
    constructor(private repo: ISaleRepository) {}
    async execute(skip: number, take: number): Promise<ListSalesResult> {
        return this.repo.getMany(skip, take)
    }
}
