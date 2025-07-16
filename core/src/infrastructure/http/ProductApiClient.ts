/* eslint-disable @typescript-eslint/no-explicit-any */
import axios from 'axios';
import {IProductRepository} from "@/domain/repositories/IProductRepository.ts";
import dotenv from "dotenv";
dotenv.config();

const BASE_URL = process.env.BASE_URL!
const KONG_API_KEY = process.env.KONG_API_KEY!
const PRODUCT_API_TOKEN = process.env.PRODUCT_API_TOKEN!
export class ProductApiClient implements IProductRepository{
    async getProductById(productId: number) {
        try {
            const res = await axios.get(`${BASE_URL}/products/${productId}`, {
                headers: {
                    Authorization: `Bearer ${PRODUCT_API_TOKEN}`,
                    apikey: KONG_API_KEY
                },
            });
            console.log(res.data.data);
            return res.data.data;
        }
        catch(error:any) {
            throw new Error(`Erreur lors de la récupération du produit ${productId} : ${error.message} ${KONG_API_KEY}`);
        }
    }
}
