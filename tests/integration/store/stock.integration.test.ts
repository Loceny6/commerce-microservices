import request from 'supertest';
import app from '@/interfaces/api/server';
import dotenv from "dotenv";
import main from "../../../prisma/seed.ts";

dotenv.config()
const API_TOKEN = process.env.API_TOKEN
describe('GET /api/v1/stores/:id/stock', () => {
    beforeAll(async () => {
        await main()
    });
    it('retourne le stock d’un magasin existant', async () => {
        const res = await request(app)
            .get('/api/v1/stores/1/stock')
            .set('Authorization', `Bearer ${API_TOKEN}`)
            .expect(200);
        expect(res.body.data.length).toBeGreaterThanOrEqual(1)
        expect(res.body.status).toBe(200)
    });

    it('retourne 400 si le magasin n’existe pas', async () => {
        const res = await request(app)
            .get('/api/v1/stores/abc/stock')
            .set('Authorization', `Bearer ${API_TOKEN}`)
            .expect(400);
        expect(res.body.status).toBe(400);
        expect(res.body.message).toMatch(/invalide/i);
    })


});
