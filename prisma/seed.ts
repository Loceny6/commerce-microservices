/* eslint-disable @typescript-eslint/no-explicit-any */
import {PrismaClient, UserRole, PaymentMethod} from '@prisma/client';
import axios from 'axios';

const prisma = new PrismaClient();

const storeNames = ['Magasin A', 'Magasin B', 'Magasin C', 'Centre Logistique'];
const roles: UserRole[] = [UserRole.EMPLOYEE, UserRole.EMPLOYEE, UserRole.MANAGER];
const paymentMethods: PaymentMethod[] = ['CASH', 'CARD'];

async function getRandomUsers(count: number) {
    const {data} = await axios.get(`https://randomuser.me/api/?results=${count}&nat=fr`);
    return data.results.map((u: any) => ({
        firstName: u.name.first,
        lastName: u.name.last,
        email: u.email,
        password: u.login.password,
    }));
}

 export default async function main() {
    console.log('Suppression des anciennes données...');
    await prisma.$transaction([
        prisma.return.deleteMany(),
        prisma.saleItem.deleteMany(),
        prisma.sale.deleteMany(),
        prisma.user.deleteMany(),
        prisma.stock.deleteMany(),
        prisma.product.deleteMany(),
        prisma.store.deleteMany(),
    ]);
    console.log('Création de la maison mère...');
    const headOffice = await prisma.headOffice.create({
        data: {
            name: 'Maison Mère LOG430',
            adresse: "Head office 123"
        },
    });
    console.log('Récupération des produits depuis FakeStore API...');
    const {data: productsData} = await axios.get('https://fakestoreapi.com/products');
    const products = await Promise.all(productsData.map((p: any) =>
        prisma.product.create({
            data: {
                name: p.title,
                description: p.description,
                price: Math.round(p.price * 100) / 100,
                category: p.category,
            },
        })
    ));

    console.log('Création des magasins...');
    const stores = await Promise.all(storeNames.map(name =>
        prisma.store.create({
            data: {
                name,
                adresse: `123 adresse ${name}`,
                headOfficeId: headOffice.id,
                type: name == 'Centre Logistique' ? 'LOGISTICS' : 'REGULAR'
            }
        })
    ));

    console.log('Ajout des stocks pour chaque magasin...');
    for (const store of stores) {
        for (const product of products) {
            await prisma.stock.create({
                data: {
                    storeId: store.id,
                    productId: product.id,
                    quantity: Math.floor(Math.random() * 101),
                },
            });
        }
    }

    console.log('Création des utilisateurs avec randomuser...');
    const totalUsers = roles.length * stores.length;
    const randomUsers = await getRandomUsers(totalUsers);
    let userIndex = 0;

    const storeUsers: Record<number, { id: number, role: UserRole }[]> = {};

    for (const store of stores) {
        storeUsers[store.id] = [];
        for (const role of roles) {
            const userInfo = randomUsers[userIndex++];
            const user = await prisma.user.create({
                data: {
                    firstName: userInfo.firstName,
                    lastName: userInfo.lastName,
                    email: userInfo.email,
                    role,
                    storeId: store.id,
                    password: userInfo.password,
                },
            });
            storeUsers[store.id].push({id: user.id, role});
        }
    }

    console.log('Création de ventes...');
    const soldProductIds = new Set<number>();

    for (const store of stores) {
        const salesCount = 5 + Math.floor(Math.random() * 3);
        const productsShuffled = [...products].sort(() => 0.5 - Math.random());
        if (store.type=='REGULAR') {
            for (let i = 0; i < salesCount; i++) {
                const product = productsShuffled[i];
                const quantity = 1 + Math.floor(Math.random() * 3);
                const user = storeUsers[store.id][0];
                soldProductIds.add(product.id);

                const sale = await prisma.sale.create({
                    data: {
                        userId: user.id,
                        storeId: store.id,
                        date: new Date(),
                        total: product.price * quantity,
                        payment: {
                            create: {
                                method: paymentMethods[Math.floor(Math.random() * 2)],
                                amount: product.price * quantity,
                            }
                        },
                    },
                });

                await prisma.saleItem.create({
                    data: {
                        saleId: sale.id,
                        productId: product.id,
                        quantity,
                        price: product.price,
                    },
                });
            }
        }

    }

    console.log('Ajout de retours pour chaque magasin...');
    for (const store of stores) {
        const sales = await prisma.sale.findMany({
            where: {storeId: store.id},
            include: {items: true},
        });
        if(store.type=='REGULAR') {
            for (const sale of sales.slice(0, 2)) {
                if (sale.items.length === 0) continue;
                const item = sale.items[0];
                await prisma.return.create({
                    data: {
                        saleId: sale.id,
                        items: {
                            create: {
                                saleItemId: item.id,
                                quantity: 1,
                            }
                        },
                    },
                });
            }
        }
    }
    console.log('Seed terminé avec succès !');
}

main().catch((e) => {
    console.error(e);
    process.exit(1);
}).finally(async () => {
    await prisma.$disconnect();
});
