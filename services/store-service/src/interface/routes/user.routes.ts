
// User
import {createUserController, getUserController} from "@/interface/controllers/user.controller.ts";
import {Router} from "express";

const router = Router();
router.post('/', async (req, res) => {
    await createUserController(req, res)
});
router.get('/:id', async (req, res) => {
    await getUserController(req, res);
});

export default router;