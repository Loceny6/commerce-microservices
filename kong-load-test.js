import http from 'k6/http'
import {check, sleep} from 'k6'

export const options = {

    stages: [
        { duration: '10s', target: 50 },
        { duration: '10s', target: 75 },
        { duration: '20s', target: 100 },
        { duration: '20s', target: 200 },
        { duration: '1m', target: 0 },
    ],
    thresholds: {
        http_req_duration: ['p(95)<500'],
        http_req_failed: ['rate<0.01'],
    },
}
const prodToken = __ENV.PRODUCT_TOKEN
const saleToken = __ENV.SALE_TOKEN
const cartToken = __ENV.CART_TOKEN
const storeToken = __ENV.STORE_TOKEN
const apiKey = __ENV.API_KEY

const cartHeaders = {
    'apikey': apiKey,
    'Authorization': 'Bearer ' + cartToken
}
const productHeaders = {
    'apikey': apiKey,
    'Authorization': 'Bearer ' + prodToken,
    'Content-Type': 'application/json',
}
const saleHeaders = {
    'apikey': apiKey,
    'Authorization': 'Bearer ' + saleToken
}
export default function () {
    const storerRes = http.get('http://localhost:8000/api/v1/stores/4', {headers: storeToken, tags: { name: 'get-store' }})
    check(storerRes, {
        'status is 200': (r) => r.status === 200,
    })

    const cartrRes = http.get('http://localhost:8000/api/v1/cart/customer/3/items', {headers: cartHeaders, tags: { name: 'get_cart_items' }})
    check(cartrRes, {
        'status is 200': (r) => r.status === 200,
    })

    const saleRes = http.get('http://localhost:8000/api/v1/sales', {headers: saleHeaders, tags: { name: 'get_sales' }})
    check(saleRes, {
        'status is 200': (r) => r.status === 200,
    })

    const productRes1 = http.get('http://localhost:8000/api/v1/products', {headers: productHeaders, tags: { name: 'get_products' }})
    check(productRes1, {
        'status is 200': (r) => r.status === 200,
    })


    sleep(0.1)
}


