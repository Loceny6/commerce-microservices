/* eslint-disable @typescript-eslint/no-explicit-any */
import axios from "axios";
import {IStoreRepository} from "@/domain/repositories/IStoreRepository.ts";

const KONG_API_KEY = process.env.KONG_API_KEY
const CORE_SERVICE_TOKEN = process.env.CORE_SERVICE_TOKEN

export class StoreApiClient implements IStoreRepository {
    constructor(private readonly baseUrl: string = process.env.BASE_URL!) {}
    async exists(storeId: number): Promise<boolean> {
        try {
            await axios.get(`${this.baseUrl}/stores/${storeId}`, {
                headers: {
                    Authorization: `Bearer ${CORE_SERVICE_TOKEN}`,
                    apikey: KONG_API_KEY
                }
            });
            return true;
        } catch (err: any) {
            if (err.response?.status === 404) return false;
            throw err;
        }
    }
}