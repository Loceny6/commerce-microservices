import {SaleDTO} from "@/application/dtos/sale-dto";
export interface ISaleRepository {
    createSale(data: SaleDTO): Promise<SaleDTO>;
    getSalesBetween(startDate:Date, endDate:Date): Promise<SaleDTO[]>;
}
