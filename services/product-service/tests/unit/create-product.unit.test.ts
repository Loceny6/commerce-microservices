import {MockProductRepository as repoStub, fakeProduct, fakeCreateDTO} from "../__mocks__/product-repository.mock.ts";
import {CreateProduct} from "@/application/usecases/create-product.ts";

describe('CreateProduct use case (unit)', () => {
    it('doit appeler repo.create et renvoyer le produit', async () => {
        const uc = new CreateProduct(repoStub)
        const result = await uc.execute(fakeCreateDTO)
        expect(repoStub.save).toHaveBeenCalledWith(fakeCreateDTO)
        expect(result).toEqual(fakeProduct)
    })
})
