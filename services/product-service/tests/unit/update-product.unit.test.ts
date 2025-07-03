import {UpdateProduct} from "@/application/usecases/update-product";
import {MockProductRepository as repoStub, fakeUpdateDTO, fakeUpdated} from "../__mocks__/product-repository.mock";
describe('UpdateProduct use case (unit)', () => {
    it('doit appeler repo.update et renvoyer le produit mis à jour', async () => {
        const uc = new UpdateProduct(repoStub)
        const result = await uc.execute(1, fakeUpdateDTO)
        expect(repoStub.update).toHaveBeenCalledWith(1, fakeUpdateDTO)
        expect(result).toEqual(fakeUpdated)
    })
})
