import { HeadOffice } from '../entities/HeadOffice';
export interface IHeadOfficeRepository {
    create(name: string, adresse: string): Promise<HeadOffice>;
    findById(id: number): Promise<HeadOffice | null>;
}