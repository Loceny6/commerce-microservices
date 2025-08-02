/* eslint-disable @typescript-eslint/no-explicit-any */
import { Request, Response } from 'express';
import { SauveAuditEventtUseCase } from '@/application/usecases/SaveAuditEventUseCase';
import { errorResponse, successResponse } from '../utils/api-response.utils';
import { IAuditRepository } from '@/domain/repositories/IAuditRepository';
import { buildPagination, getPagination } from '../utils/pagination';
import { GetAuditEventsUseCase } from '@/application/usecases/GetAuditEvents';

export class AuditController {
    private readonly createUC: SauveAuditEventtUseCase;
    private readonly getUC: GetAuditEventsUseCase;
    constructor(private readonly repo: IAuditRepository) {
        this.createUC = new SauveAuditEventtUseCase(repo);
        this.getUC = new GetAuditEventsUseCase(repo);
    }

    geAuditEventLogs = async (req: Request, res: Response): Promise<Response> => {
        const path = req.originalUrl
        try {
            const { aggregateId, type } = req.params;
            const id = parseInt(req.params.id, 10);
            const { page, size, skip } = getPagination(req.query);
            const logs = await this.getUC.execute(size, skip, id, aggregateId, type,);
            const pagination = buildPagination(page, size, skip);
            return res.status(200).json(successResponse(logs, path, 'Audit events retrieved successfully', pagination));
        } catch (error: any) {
            return res.status(500).json(errorResponse(path, 'Internal Server Error', 500, `Error retrieving audit events logs: ${error.message}`));
        }
    }
}