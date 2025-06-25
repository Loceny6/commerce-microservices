import {CreateSaleDTO, ListSalesResult} from "@/application/dtos/sale.dtos.ts";
import {Sale} from "@/domain/entities/sale.ts";

export interface ISaleRepository {
    getById(id: number): Promise<Sale | null>;
    // update(id:number, data: UpdateProductDTO): Promise<Product>;
    create(data: CreateSaleDTO): Promise<Sale>;
    getMany(skip:number, take:number): Promise<ListSalesResult>
    // countAll() : Promise<number>;
    findAll(): Promise<Sale[]>
    delete(productId: number): Promise<void>
}