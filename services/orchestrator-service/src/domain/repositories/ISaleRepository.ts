import { SaleDTO } from "@/interface/dtos/sale.dto";

export interface ISaleRepository {
    createSale(data: SaleDTO): Promise<boolean>;
}