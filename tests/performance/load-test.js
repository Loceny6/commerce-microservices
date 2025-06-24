import http from 'k6/http';
import { check, sleep } from 'k6';

export let options = {
    stages: [
        { duration: '30s', target: 500 },
        { duration: '30s', target: 750 },
        { duration: '30s', target: 1000 },
        { duration: '30s', target: 1250 },
        { duration: '30s', target: 1500 },
        { duration: '1m', target: 0 },
    ],
    thresholds: {
        http_req_duration: ['p(95)<500'],
        http_req_failed: ['rate<0.01'],
    },
};

const BASE_URL = 'http://localhost:8080/api/v1';
const  headers = {
        'Content-Type': 'application/json',
        Authorization: `Bearer log430locenyapitoken123`
    }
export default function () {
    const productId = 1;
    const storeId = 1;

    // 1. GET stock
    let res1 = http.get(`${BASE_URL}/stores/${storeId}/stock`, { headers });
    check(res1, {
        'GET stock is 200': (r) => r.status === 200,
    });

    // 2. GET sales report
    let res2 = http.get(`${BASE_URL}/reports/sales?start=2025-06-01&end=2025-06-30`, { headers });
    check(res2, {
        'GET sales report is 200': (r) => r.status === 200,
    });
    // 3. PUT product update (simulate avec payload)
    const payload = JSON.stringify({
        name: 'Produit modifié',
        price: 42.0,
    });


    let res3 = http.put(`${BASE_URL}/products/${productId}`, payload, { headers });
    check(res3, {
        'PUT product is 201': (r) => r.status === 200 || r.status === 204,
    });
    sleep(1);
}
