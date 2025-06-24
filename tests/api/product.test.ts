import request from 'supertest'
import app from '../../backend/server.ts'
import * as productService from '../../backend/services/products.service'
import dotenv from "dotenv";

dotenv.config()
const API_TOKEN = process.env.API_TOKEN

jest.mock('../../backend/services/products.service')

const mockedService = productService as jest.Mocked<typeof productService>

describe('Mettre à jour un produit', () => {
    it('met à jour un produit avec succès', async () => {
        mockedService.updateProductById.mockResolvedValue(
            {
                name: 'Produit modifié',
                id: 1,
                createdAt: new Date(),
                description: 'Nouveau',
                category: null,
                price: 15.99,
                updatedAt: new Date()
            }
        )

        const res = await request(app)
            .put('/api/v1/products/1')
            .send({
                name: 'Produit modifié',
                price: 15.99,
                description: 'Nouveau'
            }).set("Authorization", `Bearer ${API_TOKEN}`);

        expect(res.status).toBe(200)
        expect(res.body.data.name).toBe('Produit modifié')
        expect(mockedService.updateProductById).toHaveBeenCalledWith(1, {
            name: 'Produit modifié',
            price: 15.99,
            description: 'Nouveau'
        })
    })

    it('retourne 400 si aucun champ n’est fourni', async () => {
        const res = await request(app).put('/api/v1/products/1').send({}).set("Authorization", `Bearer ${API_TOKEN}`);
        expect(res.status).toBe(400)
        expect(res.body.message).toMatch(/aucune donnée/i)
    })

    it('retourne 400 si l’ID est invalide', async () => {
        const res = await request(app).put('/api/v1/products/abc').send({name: 'Test'}).set("Authorization", `Bearer ${API_TOKEN}`);
        expect(res.status).toBe(400)
        expect(res.body.message).toMatch(/id.*invalide/i)
    })

    it('retourne 500 en cas d’erreur serveur', async () => {
        mockedService.updateProductById.mockRejectedValue(new Error('Erreur BD'))

        const res = await request(app).put('/api/v1/products/1').send({
            name: 'Erreur'
        }).set("Authorization", `Bearer ${API_TOKEN}`);

        expect(res.status).toBe(500)
        expect(res.body.error).toMatch(/erreur bd/i)
    })
    it('retourne 404 si pas autorisé', async () => {
        const res = await request(app).put('/api/v1/products/1');
        expect(res.status).toBe(404)
        expect(res.body.error).toMatch(/Token invalide/)
    })
})
