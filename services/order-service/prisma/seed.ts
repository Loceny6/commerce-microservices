import {prisma} from "@/infrastructure/prisma/prisma-client";

async function main() {
    const orders = [
        { customerId: 1, total: 6000, createdAt: new Date('2025-07-11T10:00:00Z') },
        { customerId: 2, total: 3000, createdAt: new Date('2025-07-11T11:30:00Z') },
        { customerId: 3, total: 11500, createdAt: new Date('2025-07-11T12:15:00Z') },
    ];
    for (const order of orders) {
        const orderId = `CMD-SEED-${order.customerId}`;
        await prisma.orderReadModel.upsert({
            where: { orderId },
            create: { ...order, orderId, status: 'CONFIRMED', updatedAt: order.createdAt },
            update: {},
        });
    }

    console.log('✅ Seed terminé avec des IDs simples.')
}

main()
    .catch(e => {
        console.error(e)
        process.exit(1)
    })
    .finally(() => prisma.$disconnect())
