// src/interfaces/routes/audit.routes.ts
import { Router } from 'express';
import { AuditController } from '@/interface/controllers/AuditController';

export function auditRouter(controller: AuditController): Router {
    const router = Router();

    router.get('/', controller.geAuditEventLogs)
    router.get('/:id', controller.geAuditEventLogs);
    router.get('/aggregate/:aggregateId', controller.geAuditEventLogs);
    router.get('/type/:type', controller.geAuditEventLogs);
    return router;
}
