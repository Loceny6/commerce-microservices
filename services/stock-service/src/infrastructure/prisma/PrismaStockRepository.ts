import { IStockRepository } from '@/domain/repositories/IStockRepository';
import { prisma } from "@/infrastructure/prisma/prisma-client";
import { Stock } from "@/domain/entities/Stock";
import { GetStockDTO } from "@/application/dtos/get-stock.dto";
import { UpdateStockDTO } from "@/application/dtos/update-stock.dto";


export class PrismaStockRepository implements IStockRepository {
    async reserveStock(storeId: number, productId: number, quantity: number): Promise<Stock> {
        const stock = await prisma.stock.update({
            where: {
                storeId_productId: {
                    storeId, productId
                }
            },
            data: { quantity: { decrement: quantity } }
        });
        return new Stock(stock.id, stock.productId, stock.storeId, stock.quantity, stock.createdAt, stock.updatedAt);
    }
    async releaseStock(storeId: number, productId: number, quantity: number): Promise<Stock> {
        const stock = await prisma.stock.update({
            where: {
                storeId_productId: {
                    storeId, productId
                }
            },
            data: { quantity: { increment: quantity } }
        });
        return new Stock(stock.id, stock.productId, stock.storeId, stock.quantity, stock.createdAt, stock.updatedAt);
    }
    async findStoreProductStock(storeId: number, productId: number): Promise<Stock> {
        const stock = await prisma.stock.findUnique(
            {
                where: {
                    storeId_productId: {
                        storeId, productId
                    }
                }
            }
        );
        return new Stock(stock!.id, productId, storeId, stock!.quantity, stock!.createdAt, stock!.updatedAt);
    }

    async create(data: Omit<Stock, 'id' | 'createdAt' | 'updatedAt'>): Promise<Stock> {
        const record = await prisma.stock.create({ data });
        return new Stock(record.id, record.productId, record.storeId, record.quantity, record.createdAt, record.updatedAt);
    }

    async updateQuantity({ storeId, productId, quantity }: UpdateStockDTO): Promise<Stock> {
        const record = await prisma.stock.update({
            where: {
                storeId_productId: {
                    storeId,
                    productId
                }
            },
            data: { quantity }
        });
        return new Stock(record.id, record.productId, record.storeId, record.quantity, record.createdAt, record.updatedAt);
    }

    async findByStore(storeId: number, take: number, skip: number): Promise<GetStockDTO> {
        const [records, totalItems] = await Promise.all([
            prisma.stock.findMany({ where: { storeId }, skip, take }),
            prisma.stock.count({ where: { storeId } }),
        ]);
        const stocks = records.map(r => new Stock(r.id, r.productId, r.storeId, r.quantity, r.createdAt, r.updatedAt));
        return { stocks, totalItems };
    }
}