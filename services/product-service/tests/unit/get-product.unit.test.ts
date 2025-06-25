import {GetProducts} from "@/application/usecases/get-products.ts";
import {MockProductRepository as repoStub, fakeProducts, fakeTotal} from "../__mocks__/product-repository.mock.ts";

describe('ListProducts use case (unit)', () => {
    it('doit renvoyer products et totalItems', async () => {
        const uc = new GetProducts(repoStub)
        const result = await uc.execute(0, 10)
        expect(repoStub.getMany).toHaveBeenCalledWith(0, 10)
        expect(repoStub.countAll).toHaveBeenCalled()
        expect(result).toEqual({
            products: fakeProducts,
            totalItems: fakeTotal,
        })
    })
})