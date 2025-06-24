import {Product} from "@/domain/entities/product.entity.ts";

export interface IProductRepository {
    getById(id: number): Promise<Product | null>;
    update(data: Product | null): Promise<Product | null>;
    save(product: Product): Promise<Product>;
    getMany(skip:number, take:number): Promise<Product[]>;
    countAll() : Promise<number>;
    findAll(): Promise<Product[]>
    delete(productId: number): Promise<void>
}