import {IStoreRepository} from '@/domain/repositories/IStoreRepository.ts';
import {Store} from '@/domain/entities/Store.ts';
import {prisma} from "@/infrastructure/prisma/prisma-client.ts";
import {StoreType} from "@prisma/client";
import {CreateStoreDTO} from "@/application/dtos/create-store.dto.ts";

export class PrismaStoreRepository implements IStoreRepository {
    async create(data: CreateStoreDTO): Promise<Store> {
        const rec = await prisma.store.create({
            data: {
                name: data.name,
                adresse: data.adresse,
                type: data.type,
                headOfficeId: data.headOfficeId
            }
        });
        return new Store(rec.id, rec.name, rec.adresse, rec.type, rec.headOfficeId);
    }

    async findById(id: number): Promise<Store | null> {
        const rec = await prisma.store.findUnique({where: {id}});
        return rec ? new Store(rec.id, rec.name, rec.adresse, rec.type, rec.headOfficeId) : null;
    }
}