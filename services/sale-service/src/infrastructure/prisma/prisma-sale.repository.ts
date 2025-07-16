/* eslint-disable @typescript-eslint/no-unused-vars */
import {ISaleRepository} from '@/domain/repositories/sale.repository'
import {Sale} from '@/domain/entities/sale'
import {SaleItem} from '@/domain/entities/sale-item'
import {Payment} from '@/domain/entities/payment'
import {SaleReturn} from '@/domain/entities/sale-return'
import {ReturnedItem} from '@/domain/entities/returned-item'
import {prismaClient} from "./prisma-client.ts";
import {SaleDTO} from "@/application/dtos/sale.dtos";

export class PrismaSaleRepository implements ISaleRepository {
    async getBetweenDates(startDate: Date, endDate: Date): Promise<Sale[]> {
        const sales = await prismaClient.sale.findMany({
            where: {
                createdAt: {
                    gte: startDate,
                    lte: endDate,
                },
            },
            include: {
                items: true,
                payment: true,
                saleReturn: {
                    include: {
                        items: true
                    }
                }
            },
        });

        return sales.map((s) => new Sale(
            s.id,
            s.userType,
            s.createdAt,
            s.userId,
            s.total,
            s.storeId,
            s.items.map(i => new SaleItem(i.id, i.saleId, i.productId, i.quantity, i.unitPrice)),
            s.payment ? new Payment(s.payment.id, s.payment.saleId, s.payment.paidAmount, s.payment.method) : null,
            s.saleReturn
                ? new SaleReturn(
                    s.saleReturn.id,
                    s.saleReturn.saleId,
                    s.saleReturn.returnedAt,
                    s.saleReturn.items.map(
                        ri => new ReturnedItem(ri.id, ri.saleItemId, ri.quantity, ri.saleReturnId)
                    )
                )
                : null
        ));
    }
    getById(id: number): Promise<Sale | null> {
        throw new Error('Method not implemented.')
    }

    findAll(): Promise<Sale[]> {
        throw new Error('Method not implemented.')
    }

    delete(productId: number): Promise<void> {
        throw new Error('Method not implemented.')
    }

    async getMany(skip: number, take: number) {
        const [rows, totalItems] = await Promise.all([
            prismaClient.sale.findMany({
                skip,
                take,
                orderBy: {createdAt: 'desc'},
                include: {
                    items: true,
                    payment: true,
                    saleReturn: {include: {items: true}},
                },
            }),
            prismaClient.sale.count(),
        ])

        const sales = rows.map(s => {
            const items = s.items.map(i => new SaleItem(i.id, i.saleId, i.productId, i.quantity, i.unitPrice))
            const payment = s.payment
                ? new Payment(s.payment.id, s.payment.saleId, s.payment.paidAmount, s.payment.method)
                : null
            const saleReturn = s.saleReturn
                ? new SaleReturn(
                    s.saleReturn.id,
                    s.saleReturn.saleId,
                    s.saleReturn.returnedAt,
                    s.saleReturn.items.map(ri => new ReturnedItem(ri.id, ri.saleItemId, ri.quantity, ri.saleReturnId))
                )
                : null

            return new Sale(s.id, s.userType, s.createdAt, s.userId, s.total, s.storeId, items, payment, saleReturn)
        })

        return {sales, totalItems}
    }

    async create(data: SaleDTO) {
        const total = data.items.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0)
        const created = await prismaClient.sale.create({
            data: {
                userId: data.userId,
                storeId: data.storeId,
                total,
                userType: data.userType,
                items: {create: data.items},
                payment: {
                    create: {
                        paidAmount: data.payment.amount,
                        method: data.payment.method,
                    },
                },
            },
            include: {
                items: true,
                payment: true,
            },
        })

        const items = created.items.map(i => new SaleItem(i.id, i.saleId, i.productId, i.quantity, i.unitPrice))
        const payment = new Payment(created.payment!.id, created.payment!.saleId, created.payment!.paidAmount, created.payment!.method)

        return new Sale(created.id, created.userType, created.createdAt, created.userId, created.total, created.storeId, items, payment, null)
    }
}
