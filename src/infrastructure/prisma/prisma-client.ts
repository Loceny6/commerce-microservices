import {PrismaClient} from '@prisma/client'
import {logger} from '@/interfaces/http/middlewares/logger.middleware'


const prismaExtended = new PrismaClient().$extends({
    query: {
        $allModels: {
            async $allOperations({model, operation, args, query}) {
                const start = performance.now()
                const result = await query(args)
                const end = performance.now()
                const time = end - start

                logger.info({
                    model,
                    operation,
                    args,
                    duration: time.toFixed(2) + 'ms'
                }, `prisma-log: ${model}.${operation}`)

                return result
            }
        }
    }
})

type PrismaExtendedClient = typeof prismaExtended

const globalForPrisma = globalThis as unknown as {
    prisma: PrismaExtendedClient | undefined
}

export const prismaClient = globalForPrisma.prisma ?? prismaExtended

if (process.env.NODE_ENV !== 'production') {
    globalForPrisma.prisma = prismaClient
}
