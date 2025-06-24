import { Product } from "@/domains/product/product.entity.ts";
import { IProductRepository } from "@/domains/product/product.repository.ts";
import { prismaClient } from "@/infrastructure/prisma/prisma-client.ts";

export class PrismaProductRepository implements IProductRepository {
  async save(product: Product): Promise<Product> {
    const created = await prismaClient.product.create({
      data: {
        name: product.name,
        description: product.description,
        category: null,
        price: product.price,
      },
    });

    return new Product(
      created.id,
      created.name,
      created.description,
      created.category,
      created.price,
      created.createdAt,
      created.updatedAt
    );
  }
  async update(data: {
    productId: number;
    name?: string;
    description?: string;
    category?: string;
    price?: number;
  }): Promise<Product> {

    const existing = await prismaClient.product.findUnique({
      where: { id: data.productId },
    });

    if (!existing) {
      throw new Error('NOT_FOUND');
    }
    const updated = await prismaClient.product.update({
      where: { id: data.productId },
      data: {
        name: data.name,
        description: data.description,
        category: data.category,
        price: data.price,
      },
    });

    return new Product(
      updated.id,
      updated.name,
      updated.description,
      updated.category,
      updated.price,
      updated.createdAt,
      updated.updatedAt
    );
  }

  async findById(productId: number): Promise<Product | null> {
    const p = await prismaClient.product.findUnique({ where: { id: productId } });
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

  async delete(productId: number): Promise<void> {
    await prismaClient.product.delete({
      where: { id: productId },
    });
  }
}
