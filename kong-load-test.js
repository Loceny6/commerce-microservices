import http from 'k6/http'
import {check, sleep} from 'k6'

export const options = {
    vus: 20,
    duration: '10s',
}
const apiKey = __ENV.API_KEY
const headers = {
    'apikey': apiKey
}
export default function () {
    const res = http.get('http://localhost:8000/api/v1/cart/customer/1/items', {headers})
    check(res, {
        'status is 200': (r) => r.status === 200,
    })
    sleep(0.1)
}
