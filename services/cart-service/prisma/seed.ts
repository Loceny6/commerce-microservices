import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
    await prisma.cart.deleteMany() // clean (à enlever en prod si besoin)

    // Panier 1 - User 1
    await prisma.cart.create({
        data: {
            customerId: 1,
            items: {
                create: [
                    { productId: 101, quantity: 2 },
                    { productId: 102, quantity: 1 }
                ]
            }
        }
    })

    // Panier 2 - User 2
    await prisma.cart.create({
        data: {
            customerId: 2,
            items: {
                create: [
                    { productId: 201, quantity: 3 },
                    { productId: 202, quantity: 1 },
                    { productId: 203, quantity: 2 }
                ]
            }
        }
    })

    // Panier 3 - User 3
    await prisma.cart.create({
        data: {
            customerId: 3,
            items: {
                create: [
                    { productId: 301, quantity: 1 },
                    { productId: 302, quantity: 1 }
                ]
            }
        }
    })

    console.log('✅ Database seeded!')
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(() => {
        prisma.$disconnect()
    })
