import {ICartRepository} from '@/domain/repositories/ICartRepository';
import {Cart} from '@/domain/entities/Cart';
import {CartItem} from '@/domain/entities/CartItem';
import {prisma} from "@/infrastructure/prisma/prisma-client";
import {AddCartDTO} from "@/application/dtos/add-cart-dto";

export class PrismaCartRepository implements ICartRepository {
    async clearCustomerCart(customerId: number): Promise<void> {
        await prisma.cartItem.deleteMany({
            where: { Cart: { customerId } }
        })
    }
    async addItem(
        input: AddCartDTO
    ): Promise<Cart> {
        let cartRecord = await prisma.cart.findUnique({
            where: {customerId: input.customerId},
            include: {items: true},
        });
        if (!cartRecord) {
            cartRecord = await prisma.cart.create({
                data: {
                    customerId: input.customerId,
                },
                include: {items: true},
            });
        }
        const existing = cartRecord.items.find((i:CartItem)  => i.productId === input.productId);
        if (existing) {
            await prisma.cartItem.update({
                where: {id: existing.id},
                data: {quantity: existing.quantity + input.quantity},
            });
        } else {
            await prisma.cartItem.create({
                data: {
                    cartId: cartRecord.id,
                    quantity: input.quantity,
                    productId: input.productId,
                    unitPrice: input.unitPrice,
                },
            });
        }
        const updated = await prisma.cart.findUnique({
            where: {id: cartRecord.id},
            include: {items: true},
        });
        const items = updated?.items.map(i => new CartItem(i.id, i.cartId, i.productId, i.quantity, i.unitPrice));
        return new Cart(updated!.id, updated!.customerId, items!, updated!.createdAt,  updated!.updatedAt);
    }

    async getByCustomer(customerId: number): Promise<Cart> {
        const cartRecord = await prisma.cart.findUnique({
            where: {customerId},
            include: {items: true},
        });
        if (!cartRecord) {
            return new Cart(null, customerId, [], new Date(), new Date());
        }
        const items: CartItem[] = cartRecord.items.map(
            (i: CartItem) => new CartItem(i.id, i.cartId, i.productId, i.quantity, i.unitPrice)
        );
        return new Cart(cartRecord.id, cartRecord.customerId, items, cartRecord.createdAt, cartRecord.updatedAt);
    }
}