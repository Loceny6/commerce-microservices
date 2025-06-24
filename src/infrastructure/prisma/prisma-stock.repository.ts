import { IStockRepository } from '@/domains/stock/stock.repository.ts'
import { Stock } from '@/domains/stock/stock.entity.ts'
import {prismaClient} from "@/infrastructure/prisma/prisma-client.ts";


export class PrismaStockRepository implements IStockRepository {
    async findByStoreId(storeId: number): Promise<Stock[]> {
        const records = await prismaClient.stock.findMany({
            where: { storeId },
            select: {
                productId: true,
                storeId: true,
                quantity: true
            }
        })

        return records.map((record) => ({
            productId: record.productId,
            storeId: record.storeId,
            quantity: record.quantity
        }))
    }
}
