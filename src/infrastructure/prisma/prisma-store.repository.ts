import { Stock } from "@/domains/stock/stock.entity.ts";
import {Store, StorePerformance} from "@/domains/store/store.entity.ts"
import {IStoreRepository} from "@/domains/store/store.repository.ts"
import {prismaClient} from "@/infrastructure/prisma/prisma-client.ts"
import {StoreType} from "@prisma/client";

export class PrismaStoreRepository implements IStoreRepository {
  async getStoresPerformance(skip: number, size: number): Promise<StorePerformance[]> {
    const stores = await prismaClient.store.findMany({
      where:{
        type :{not:"LOGISTICS"}
      },
      skip,
      take:size,
      include: {
        sales: true,
        stocks: true,
      },
    })

    return stores.map((store) => {
      const totalSales = store.sales.length
      const totalRevenue = store.sales.reduce((acc, sale) => acc + sale.total, 0)
      const totalStock = store.stocks.reduce((acc, stock) => acc + stock.quantity, 0)

      return {
        storeId: store.id,
        storeName: store.name,
        totalSales,
        totalRevenue,
        totalStock,
      }
    })
  }
  async findStoreStocksByStoreId(storeId: number, skip: number, itemsByPage: number): Promise<Stock[]> {
      return prismaClient.stock.findMany({
        where: { storeId },
        skip,
        take: itemsByPage,
        include: {
          product: {
            select: {
              id: true,
              name: true,
              price: true,
              category: true,
            },
          },
        },
      })
  }
  async countStoresByType(type: StoreType='REGULAR'): Promise<number> {
    return prismaClient.store.count({
      where: {
        type:type
      },
    })
  }


  async update(data:{ storeId: number; name?: string; adresse?: string; type?: string }) {
    const updated = await prismaClient.store.update( {where: { id: data.storeId }, data:{name:data.name, adresse:data.adresse

    }})
    return new Store(
        updated.id,
        updated.headOfficeId,
        updated.name,
        updated.adresse,
        updated.type,
    )
  }

  async findById(storeId: number): Promise<Store | null> {
    const s = await prismaClient.store.findUnique({ where: { id: storeId } })
    if (!s) return null
    return new Store(s.id,s.headOfficeId, s.name, s.adresse, s.type)
  }
}
