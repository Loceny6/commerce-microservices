import { Store } from '../entities/Store';
import {CreateStoreDTO} from "@/application/dtos/create-store.dto.ts";
export interface IStoreRepository {
    create(data:CreateStoreDTO): Promise<Store>;
    findById(id: number): Promise<Store | null>;
}