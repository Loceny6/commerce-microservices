import { IHeadOfficeRepository } from '@/domain/repositories/IHeadOfficeRepository';
import { HeadOffice } from '@/domain/entities/HeadOffice';
import {prisma} from '@/infrastructure/prisma/prisma-client';
export class PrismaHeadOfficeRepository implements IHeadOfficeRepository {
    async create(name: string, adresse: string): Promise<HeadOffice> {
        const rec = await prisma.headOffice.create({ data: { name, adresse } });
        return new HeadOffice(rec.id, rec.name, rec.adresse);
    }
    async findById(id: number): Promise<HeadOffice | null> {
        const rec = await prisma.headOffice.findUnique({ where: { id } });
        return rec ? new HeadOffice(rec.id, rec.name, rec.adresse) : null;
    }
}