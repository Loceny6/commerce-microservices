import {IStockRepository} from '@/domain/repositories/IStockRepository.ts';
import {prisma} from "@/infrastructure/prisma/prisma-client.ts";
import {Stock} from "@/domain/entities/Stock.ts";
import {GetStockDTO} from "@/application/dtos/get-stock.dto.ts";
import {UpdateStockDTO} from "@/application/dtos/update-stock.dto.ts";


export class PrismaStockRepository implements IStockRepository {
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
        const record = await prisma.stock.create({data});
        return new Stock(record.id, record.productId, record.storeId, record.quantity, record.createdAt, record.updatedAt);
    }

    async updateQuantity({storeId, productId, quantity}: UpdateStockDTO): Promise<Stock> {
        const record = await prisma.stock.update({
            where: {
                storeId_productId: {
                    storeId,
                    productId
                }
            },
            data: {quantity}
        });
        return new Stock(record.id, record.productId, record.storeId, record.quantity, record.createdAt, record.updatedAt);
    }

    async findByStore(storeId: number, take: number, skip: number): Promise<GetStockDTO> {
        const [records, totalItems] = await Promise.all([
            prisma.stock.findMany({where: {storeId}, skip, take}),
            prisma.stock.count({where: {storeId}}),
        ]);
        const stocks = records.map(r => new Stock(r.id, r.productId, r.storeId, r.quantity, r.createdAt, r.updatedAt));
        return {stocks, totalItems};
    }
}