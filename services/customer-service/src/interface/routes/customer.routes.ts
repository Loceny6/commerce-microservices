import {Router} from 'express';
import {
    createCustomerController,
} from '@/interface/controllers/CustomerController.ts';

const router = Router();


router.post('/', async (req, res) => {
    await createCustomerController(req, res);
});

export default router;