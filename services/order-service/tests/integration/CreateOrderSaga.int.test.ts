import request from "supertest";
import nock from "nock";
import app from "@/app";
import { config } from "@/config/config";
import { nats } from "@/infrastructure/nats/nats";
import { NATS_SUBJECTS } from "@/infrastructure/nats/events";
import redisClient from "@/infrastructure/redis/redis-client";

describe("POST /api/v1/orders/checkout", () => {
    const gateway = new URL(config.baseUrl!);

    beforeEach(() => {
        jest.spyOn(nats, "publish").mockResolvedValue(undefined);
        jest.spyOn(redisClient, "set").mockResolvedValue("OK");
    });

    afterEach(() => {
        jest.restoreAllMocks();
        nock.cleanAll();
    });

    it("publie la commande avec les articles et le total du panier", async () => {
        const items = [
            { productId: 1, quantity: 2, unitPrice: 10 },
            { productId: 2, quantity: 1, unitPrice: 20 },
        ];
        const cart = nock(gateway.origin, { reqheaders: config.services.cart.headers })
            .get(`${gateway.pathname}/cart/customer/1/items`)
            .reply(200, { data: { customerId: 1, items } });

        const response = await request(app)
            .post("/api/v1/orders/checkout")
            .send({ customerId: 1 })
            .set(config.services.saga.headers);

        cart.done();
        expect(response.status).toBe(201);
        expect(nats.publish).toHaveBeenCalledWith(NATS_SUBJECTS.COMMANDE_CREE, expect.objectContaining({
            aggregateId: expect.stringMatching(/^CMD-/),
            payload: expect.objectContaining({ userId: 1, items, payment: { amount: 40, method: "CARD" } }),
        }));
    });

    it("rejette un panier vide avant de publier", async () => {
        const cart = nock(gateway.origin, { reqheaders: config.services.cart.headers })
            .get(`${gateway.pathname}/cart/customer/9999/items`)
            .reply(200, { data: { customerId: 9999, items: [] } });

        const response = await request(app)
            .post("/api/v1/orders/checkout")
            .send({ customerId: 9999 })
            .set(config.services.saga.headers);

        cart.done();
        expect(response.status).toBe(500);
        expect(response.body.error).toMatch(/cart is empty/i);
        expect(nats.publish).not.toHaveBeenCalled();
    });
});
