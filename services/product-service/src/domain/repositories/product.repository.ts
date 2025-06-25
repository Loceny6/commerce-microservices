import {Product} from "@/domain/entities/product.entity.ts";
import {CreateProductDTO, UpdateProductDTO} from "@/application/dtos/product.dtos.ts";

export interface IProductRepository {
    getById(id: number): Promise<Product | null>;
    update(id:number, data: UpdateProductDTO): Promise<Product>;
    save(data: CreateProductDTO): Promise<Product>;
    getMany(skip:number, take:number): Promise<Product[]>;
    countAll() : Promise<number>;
    findAll(): Promise<Product[]>
    delete(productId: number): Promise<void>
}