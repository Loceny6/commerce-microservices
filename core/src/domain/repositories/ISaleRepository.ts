import {CreateSaleDTO} from "@/application/dtos/create-sale-dto";
import {Sale} from "@/domain/entities/Sale";

export interface ISaleRepository {
    createSale(data: CreateSaleDTO): Promise<Sale>;
    getSalesBetween(startDate:Date, endDate:Date): Promise<Sale[]>;
}
