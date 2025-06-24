import express from 'express'
import dotenv from 'dotenv'
import {productRoutes} from "@/interface/routes/product.routes";

dotenv.config()

const app = express()
app.use(express.json())

app.use('/products', productRoutes)

const port = process.env.PORT || 3000
app.listen(port, () => {
    console.log(`Product Service running on port ${port}`)
})
