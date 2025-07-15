import {ISaleRepository} from "@/domain/repositories/sale.repository.ts";
import {Sale} from "@/domain/entities/sale.ts";

export class GetSalesBetweenDates {
    constructor(private repo: ISaleRepository) {}
    async execute(startDate: Date, endDate: Date): Promise<Sale[]> {
        return this.repo.getBetweenDates(startDate, endDate);
    }
}