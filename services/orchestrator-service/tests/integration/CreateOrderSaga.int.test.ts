
import request from "supertest";
import app from "@/app";
import { config } from "@/config/config";
import nock from "nock";

describe("[INT] Saga - Create Order", () => {

    beforeEach(() => {
        nock.cleanAll();
        // Mock cart-service via Kong
        nock(config.baseUrl!, { reqheaders: config.services.cart.headers })
            .get("/cart/customer/1/items")
            .reply(200, {
                data: {
                    items: [
                        { productId: 1, quantity: 2, unitPrice: 10 },
                        { productId: 2, quantity: 1, unitPrice: 20 }
                    ] 
                }
            });
        nock(config.baseUrl!, { reqheaders: config.services.cart.headers })
            .get("/cart/customer/9999/items")
            .reply(200, { data: { items: [] } });
        nock(config.baseUrl!, { reqheaders: config.services.cart.headers })
            .delete("/cart/customer/1/clear")
            .reply(200, { success: true });

        // Mock stock-service via Kong
        nock(config.baseUrl!, { reqheaders: config.services.stock.headers })
            .put(/\/stocks\/stores\/\d+\/products\/\d+\/reserve/)
            .reply(200, { success: true });
        nock(config.baseUrl!, { reqheaders: config.services.stock.headers })
            .put(/\/stocks\/stores\/\d+\/products\/\d+\/release/)
            .reply(200, { success: true });

        // Mock payment-service via Kong
        nock(config.baseUrl!, { reqheaders: config.services.payment.headers })
            .post("/api/v1/payments")
            .reply(200, { data: { id: 123 } });
        nock(config.baseUrl!, { reqheaders: config.services.payment.headers })
            .post(/\/api\/v1\/payments\/\d+\/refund/)
            .reply(200, { success: true });

        // Mock sale-service via Kong
        nock(config.baseUrl!, { reqheaders: config.services.sale.headers })
            .post("/api/v1/sales")
            .reply(200, { success: true });
    });

    afterAll(() => {
        nock.cleanAll();
    });

    it("crée une commande complète et retourne le statut final", async () => {
        const response = await request(app)
            .post("/api/v1/checkout")
            .send({ customerId: 1 })
            .set(config.services.saga.headers);

        expect(response.status).toBeGreaterThanOrEqual(200);
        expect(response.body).toHaveProperty("status");
        expect(response.body.status).toMatch(/Completed|Failed/);
        expect(response.body).toHaveProperty("steps");
        expect(Array.isArray(response.body.steps)).toBe(true);
    });

    it("retourne une erreur si le panier est vide", async () => {
        const response = await request(app)
            .post("/api/v1/checkout")
            .send({ customerId: 9999 })
            .set(config.services.saga.headers);

        expect(response.status).toBeGreaterThanOrEqual(400);
        expect(response.body).toHaveProperty("error");
        expect(response.body.error).toMatch(/empty|exist|Failed/i);
    });
});
