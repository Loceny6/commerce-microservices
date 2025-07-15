import {Router} from 'express';
import {createHeadOfficeController} from '../controllers/head-office.controller';
import {createSaleController, createStoreController, getStoreController} from '../controllers/store.controller';
import {cache} from "@/interface/middlewares/cache.middlware.ts";
import {safeQueryParam} from "@/interface/utils/safeQueryParam.ts";

const router = Router();

// HeadOffice
router.post('/headOffices', async (req, res) => {
    await createHeadOfficeController(req, res);
});

// Store
router.post('/', async (req, res) => {
    await createStoreController(req, res);
});
router.get('/:id', cache((req) => {
        const id = safeQueryParam(req.params.id);
        return `stores:${id}`;
    }, 120),
    async (req, res) => {
        await getStoreController(req, res);
    });

router.post('/sale/create', async (req, res) => {
    await createSaleController(req, res);
});

export default router;