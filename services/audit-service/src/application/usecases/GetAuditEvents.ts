import { AuditEvent } from "@/domain/entities/AuditEvent";
import { IAuditRepository } from "@/domain/repositories/IAuditRepository";

export class GetAuditEventsUseCase {
    constructor(private readonly auditRepository: IAuditRepository) { }

    async execute(size: number, skip: number, id?:number,  aggregateId?: string, type?: string,): Promise<AuditEvent[] | AuditEvent | null> {
        if (aggregateId) {
            return await this.auditRepository.findByAggregateId(aggregateId);
        } else if (type) {
            return await this.auditRepository.findByType(type);
        } else if (id) {
            return await this.auditRepository.findById(id);
        } else {
            return this.auditRepository.getAll(size, skip);
        }
    }
}