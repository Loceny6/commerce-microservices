import { Payment } from '@/domain/entities/Payment';
import { IPaymentRepository } from '@/domain/repositories/IPaymentRepository';
import { prisma } from './prisma-client';

export class PrismaPaymentRepository implements IPaymentRepository {
    async findById(paymentId: number): Promise<Payment | null> {
        const payement = await prisma.payment.findUnique({
            where: { id: paymentId },
    })
        if (!payement) {
            return null;
        }
        return new Payment(
            payement.id,
            payement.amount,
            payement.method,
            payement.refunded,
            payement.createdAt,
            payement.updatedAt
        );
    }

    async create(amount:number, method:string): Promise<Payment> {
        const payement = await prisma.payment.create({
            data: {
                amount,
                method: method as 'CASH' | 'CARD'
            },
        });
        return new Payment(
            payement.id,
            payement.amount,
            payement.method,
            payement.refunded,
            payement.createdAt,
            payement.updatedAt
        );
    }

    async refund(paymentId: number): Promise<Payment> {
        const payement = await prisma.payment.update({
            where: { id: paymentId },
            data: { refunded: true },
        });
        return new Payment(
            payement.id,
            payement.amount,
            payement.method,
            payement.refunded,
            payement.createdAt,
            payement.updatedAt
        );
    }
}