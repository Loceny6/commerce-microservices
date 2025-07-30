import { PrismaClient } from '@prisma/client';
import { OrderSagaState } from '@/interface/types/OrderSagaState';
import { ISagaRepository } from '@/domain/repositories/ISagaRepository';

const prisma = new PrismaClient();

export class PrismaSagaLogRepository implements ISagaRepository {
    async saveSagaLog(state: OrderSagaState): Promise<void> {
        await prisma.sagaLog.create({
            data: {
                customerId: state.customerId,
                status: state.status,
                currentStep: state.currentState,
                error: state.error,
                steps: {
                    create: state.steps.map(step => ({
                        stepName: step.stepName,
                        status: step.status,
                        timestamp: new Date(step.timestamp),
                        details: step.details || null,
                    }))
                }
            }
        });
    }
}
