import { Request, Response } from 'express';
import { ReplyEventUseCase } from '../../application/usecases/ReplyEventUseCase';
import { IEventStoreRepository } from '@/domain/repositories/IEventStoreRepository';
import { errorResponse, successResponse } from '../utils/api-response.utils';

export class EventStoreController {
    private readonly replyEventUseCase: ReplyEventUseCase;
    constructor(private readonly eventStoreRepo: IEventStoreRepository) {
        this.replyEventUseCase = new ReplyEventUseCase(this.eventStoreRepo);
    }
    replayAggregateController = async (req: Request<{ aggregateId: string }>, res: Response) => {
        const { aggregateId } = req.params;

        if (!aggregateId) {
            return res.status(400).json(errorResponse(req.originalUrl, 'Aggregate ID is required', 400));
        }

        try {
            const stateResponse = await this.replyEventUseCase.execute(aggregateId);
            const replayResponse = {
                aggregateId,
                state: stateResponse?.state,
                eventCount: stateResponse?.eventCount,
                message: 'Aggregate state replayed successfully',
                timestamp: new Date().toISOString()
            };
            if (!stateResponse) {
                return res.status(404).json(errorResponse(req.originalUrl, 'Aggregate state not found', 404));
            }
            return res.status(200).json(successResponse(req.originalUrl, replayResponse, 'Aggregate state retrieved successfully'));
        } catch (error) {
            console.error("Error retrieving aggregate state:", error);
            return res.status(500).json(errorResponse(req.originalUrl, 'Internal server error', 500, error instanceof Error ? error.message : String(error)));
        }
    }
}


