/* eslint-disable @typescript-eslint/no-explicit-any */
import axios from "axios";
import {IStoreRepository} from "@/domain/repositories/IStoreRepository.ts";

export class StoreApiClient implements IStoreRepository {
    constructor(private readonly baseUrl: string = process.env.STORE_SERVICE_URL!) {}
    async exists(storeId: number): Promise<boolean> {
        try {
            await axios.get(`${this.baseUrl}/api/v1/stores/${storeId}`);
            return true;
        } catch (err: any) {
            if (err.response?.status === 404) return false;
            throw err;
        }
    }
}