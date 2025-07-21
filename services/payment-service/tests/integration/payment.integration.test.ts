import request from 'supertest';
import app from '@/app';

describe('Payment Integration (no mocks)', () => {
    it('should create a payment (POST /api/v1/payments)', async () => {
        const res = await request(app)
            .post('/api/v1/payments')
            .send({ amount: 42.5, method: 'CASH' })
            .set('Authorization', `Bearer ${process.env.API_TOKEN}`);

        expect(res.status).toBe(201);
        expect(res.body.success).toBe(true);
        expect(res.body.data).toMatchObject({
            amount: 42.5,
            method: 'CASH',
            refunded: false
        });
    });

    it('should refund a payment (POST /api/v1/payments/:id/refund)', async () => {
        const creation = await request(app)
            .post('/api/v1/payments')
            .send({ amount: 100, method: 'CARD' })
            .set('Authorization', `Bearer ${process.env.API_TOKEN}`);

        const paymentId = creation.body.data.id;

        const refund = await request(app)
            .post(`/api/v1/payments/${paymentId}/refund`)
            .set('Authorization', `Bearer ${process.env.API_TOKEN}`)
            .send();

        expect(refund.status).toBe(200);
        expect(refund.body.success).toBe(true);
        expect(refund.body.data).toMatchObject({
            id: paymentId,
            refunded: true,
        });
    });
});
