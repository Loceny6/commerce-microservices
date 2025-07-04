import {Router} from 'express';
import {createHeadOfficeController} from '../controllers/head-office.controller';
import {createStoreController, getStoreController} from '../controllers/store.controller';

const router = Router();

// HeadOffice
router.post('/headOffices', async (req, res) => {
    await createHeadOfficeController(req, res);
});

// Store
router.post('/', async (req, res) => {
    await createStoreController(req, res);
});
router.get('/:id', async (req, res) => {
    await getStoreController(req, res);
});

export default router;