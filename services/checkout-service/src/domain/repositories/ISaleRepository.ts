import {SaleDto} from "@/application/dtos/sale-dto.ts";

export interface ISaleRepository {
    createSale(data: SaleDto): Promise<SaleDto>;
}
