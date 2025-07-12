import {prisma} from "@/infrastructure/prisma/prisma-client";

async function main() {
    // Nettoyage des données existantes
    await prisma.cartItem.deleteMany()
    await prisma.cart.deleteMany()

    // Cart 1 - customerId: 1
    await prisma.cart.create({
        data: {
            id: 1,
            customerId: 1,
            createdAt: new Date('2025-07-11T10:00:00Z'),
            items: {
                create: [
                    { id: 1, productId: 1, quantity: 2, unitPrice: 1500 },
                    { id: 2, productId: 2, quantity: 1, unitPrice: 3000 }
                ]
            }
        }
    })

    // Cart 2 - customerId: 2
    await prisma.cart.create({
        data: {
            id: 2,
            customerId: 2,
            createdAt: new Date('2025-07-11T11:30:00Z'),
            items: {
                create: [
                    { id: 3, productId: 3, quantity: 3, unitPrice: 1000 }
                ]
            }
        }
    })

    // Cart 3 - customerId: 3
    await prisma.cart.create({
        data: {
            id: 3,
            customerId: 3,
            createdAt: new Date('2025-07-11T12:15:00Z'),
            items: {
                create: [
                    { id: 4, productId: 1, quantity: 1, unitPrice: 1500 },
                    { id: 5, productId: 4, quantity: 2, unitPrice: 2500 },
                    { id: 6, productId: 5, quantity: 1, unitPrice: 5000 }
                ]
            }
        }
    })

    console.log('✅ Seed terminé avec des IDs simples.')
}

main()
    .catch(e => {
        console.error(e)
        process.exit(1)
    })
    .finally(() => prisma.$disconnect())
