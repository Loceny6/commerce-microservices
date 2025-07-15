import {SaleDTO, ListSalesResult} from "@/application/dtos/sale.dtos.ts";
import {Sale} from "@/domain/entities/sale.ts";

export interface ISaleRepository {
    getById(id: number): Promise<Sale | null>;
    create(data: SaleDTO): Promise<Sale>;
    getMany(skip:number, take:number): Promise<ListSalesResult>
    findAll(): Promise<Sale[]>
    delete(productId: number): Promise<void>
    getBetweenDates(startDate: Date, endDate: Date): Promise<Sale[]>
}