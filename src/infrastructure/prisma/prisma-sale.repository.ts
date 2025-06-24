import { ISaleRepository } from "@/domains/sale/sale.repository.ts";
import { prismaClient } from "@/infrastructure/prisma/prisma-client.ts";
import {Sale} from "@/domains/sale/sale.entity.ts";

export class PrismaSaleRepository implements ISaleRepository {
    async getSalesBetween(start: Date, end: Date): Promise<Sale[]> {
        return prismaClient.sale.findMany({
            where: {
                date: {
                    gte: start,
                    lte: end,
                },
            },
            include: {
                items: {
                    include: {
                        product: true,
                    },
                },
            },
        });

    }
}
