import {Product} from "@/domain/entities/product.entity.ts";
import {IProductRepository} from "@/domain/repositories/product.repository.ts";
import {prismaClient} from "./prisma-client.ts";

export class PrismaProductRepository implements IProductRepository {
    async save(product: Product): Promise<Product> {
        return prismaClient.product.create({
            data: {
                name: product.name,
                description: product.description,
                category: null,
                price: product.price,
            },
        });
    }

    getById(id: number): Promise<Product | null> {
        return prismaClient.product.findUnique({where: {id}});
    }

    getMany(skip: number, take: number): Promise<Product[]> {
        return prismaClient.product.findMany({
            skip,
            take
        })
    }

    countAll(): Promise<number> {
        return prismaClient.product.count()
    }

    async update(data: Product): Promise<Product> {
        const existing = await prismaClient.product.findUnique({
            where: {id: Number(data.id)},
        });
        if (!existing) {
            throw new Error('NOT_FOUND');
        }
      return  prismaClient.product.update({
            where: {id: data.id!},
            data: {
                name: data.name,
                description: data.description,
                category: data.category,
                price: data.price,
            },
        });

    }

    async findById(productId: number): Promise<Product | null> {
        const p = await prismaClient.product.findUnique({where: {id: productId}});
        if (!p) return null;
        return new Product(
            p.id,
            p.name,
            p.description,
            p.category,
            p.price,
            p.createdAt,
            p.updatedAt
        );
    }
    async findAll(): Promise<Product[]> {
        const products = await prismaClient.product.findMany();
        return products.map(
            (p) =>
                new Product(
                    p.id,
                    p.name,
                    p.description,
                    p.category,
                    p.price,
                    p.createdAt,
                    p.updatedAt
                )
        );
    }
    async delete(id: number): Promise<void> {
        await prismaClient.product.delete({
            where: {id},
        });
    }
}
