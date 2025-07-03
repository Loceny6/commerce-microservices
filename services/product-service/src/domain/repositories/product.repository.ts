import {Product} from "@/domain/entities/product.entity";
import {CreateProductDTO, UpdateProductDTO} from "@/application/dtos/product.dtos";

export interface IProductRepository {
    getById(id: number): Promise<Product | null>;
    update(id:number, data: UpdateProductDTO): Promise<Product>;
    save(data: CreateProductDTO): Promise<Product>;
    getMany(skip:number, take:number): Promise<Product[]>;
    countAll() : Promise<number>;
    findAll(): Promise<Product[]>
    delete(productId: number): Promise<void>
}