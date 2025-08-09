import { makeHeaders } from "@/interface/utils/makers";
import dotenv from 'dotenv';
dotenv.config();
export const config = {
    port: process.env.PORT || 5007,
    env: process.env.NODE_ENV || 'development',
    baseUrl: process.env.BASE_URL,
    services: {
        saga: {
            headers: { 'Authorization': `Bearer ${process.env.API_TOKEN}`, },
        },
        sale: {
            headers: makeHeaders('sale'),
        },
        payment: {
            headers: makeHeaders('payment'),
        },

        stock: {
            headers: makeHeaders('stock'),
        },
        cart: {
            headers: makeHeaders('cart'),
        },
    }
} as const;


