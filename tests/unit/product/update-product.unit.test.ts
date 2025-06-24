import { updateProduct } from '@/application/product/update-product'
import { InMemoryProductRepository } from '../../__mocks__/in-memory-product.repository'
import {Product} from "@/domains/product/product.entity.ts";

describe('updateProduct (use case)', () => {
    it('met à jour le nom du produit', async () => {
        const repo = new InMemoryProductRepository()
        const product = new Product(1, "Old", "Old desc", "Old Cat",  10)
        repo.products = [
           product
        ]
        const result = await updateProduct( {
            productId: 1,
            name: 'New product',
        }, repo)

        expect(result.name).toBe('New product')
        expect(repo.products[0].name).toBe('New product')
    })

    it('échoue si le produit n’existe pas', async () => {
        const repo = new InMemoryProductRepository()
        await expect(updateProduct({ productId: 99, name: 'Test' }, repo))
            .rejects
            .toThrow('Produit non trouvé')
    })
})
