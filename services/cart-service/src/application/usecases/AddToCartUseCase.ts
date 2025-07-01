import {ICartRepository} from "@/domain/repositories/ICartRepository.ts";
import {AddCartDTO} from "@/application/dtos/add-cart-dto.ts";

export class AddToCartUseCase {
    constructor(private repo: ICartRepository) {}
    async execute(input: AddCartDTO) {
        return this.repo.addItem(input);
    }
}