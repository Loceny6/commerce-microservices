import request from 'supertest';
import {prisma} from "@/infrastructure/prisma/prisma-client.ts";
import app from "@/app.ts";

const API_TOKEN = process.env.API_TOKEN

describe('Store-Service integration', () => {
    beforeAll(async () => {
        await prisma.user.deleteMany();
        await prisma.store.deleteMany();
        await prisma.headOffice.deleteMany();
    });
    afterAll(async () => await prisma.$disconnect());

    it('should create and fetch head office, store, user', async () => {
        // HEAD OFFICE
        const hoRes = await request(app).post('/api/v1/stores/headOffices')
            .send({name: 'HQ', adresse: 'Addr'})
            .set('Authorization', `Bearer ${API_TOKEN}`);
        expect(hoRes.status).toBe(201);
        const hoId = hoRes.body.data.id;

        // STORE
        const stRes = await request(app).post('/api/v1/stores').send({
            name: 'S1',
            adresse: 'Addr1',
            type: 'REGULAR',
            headOfficeId: hoId
        }).set('Authorization', `Bearer ${API_TOKEN}`);

        expect(stRes.status).toBe(201);
        const stId = stRes.body.data.id;

        // USER
        const usRes = await request(app).post('/api/v1/users').send({
            firstName: 'Jane',
            lastName: 'Doe',
            email: 'jane@example.com',
            password: 'pwd',
            role: 'MANAGER',
            storeId: stId,
            headOfficeId: hoId
        }).set('Authorization', `Bearer ${API_TOKEN}`);
        expect(usRes.status).toBe(201);
        const uId = usRes.body.data.id;

        // GET STORE
        const getSt = await request(app).get(`/api/v1/stores/${stId}`)
            .set('Authorization', `Bearer ${API_TOKEN}`);
        expect(getSt.status).toBe(200);
        expect(getSt.body.data.id).toBe(stId);

        // GET USER
        const getUs = await request(app).get(`/api/v1/users/${uId}`)
            .set('Authorization', `Bearer ${API_TOKEN}`);
        expect(getUs.status).toBe(200);
        expect(getUs.body.data.id).toBe(uId);
    });
});