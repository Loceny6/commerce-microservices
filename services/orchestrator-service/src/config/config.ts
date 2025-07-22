import { makeHeaders } from "@/interface/utils/makers";

export const config = {
    port: process.env.PORT || 5007,
    env: process.env.NODE_ENV || 'development',
    baseUrl: process.env.BASE_URL,
    services: {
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


