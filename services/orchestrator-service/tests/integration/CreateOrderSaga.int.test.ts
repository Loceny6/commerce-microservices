import request from "supertest";
import app from "@/app";
import { config } from "@/config/config";

describe("[INT] Saga - Create Order", () => {
    it("crée une commande complète et retourne le statut final", async () => {
        const response = await request(app)
            .post("/api/v1/checkout")
            .send({ customerId: 1 })
            .set(config.services.saga.headers);

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty("status");
        expect(response.body.status).toMatch(/Completed|Failed/);
        expect(response.body).toHaveProperty("steps");
        expect(Array.isArray(response.body.steps)).toBe(true);
        expect(response.body.steps[0].stepName).toBe("Commande créée");
    });

    it("retourne une erreur si le panier est vide", async () => {
        // On suppose que le client 9999 n'a pas de panier
        const response = await request(app)
            .post("/api/v1/checkout")
            .send({ customerId: 9999 })
            .set(config.services.saga.headers);

        expect(response.status).toBeGreaterThanOrEqual(400);
        expect(response.body).toHaveProperty("error");
        expect(response.body.error).toMatch(/empty|exist|Failed/i);
    });
});
