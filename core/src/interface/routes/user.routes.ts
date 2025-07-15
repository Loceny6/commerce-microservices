
// User
import {createUserController, getUserController} from "@/interface/controllers/user.controller.ts";
import {Router} from "express";
import {cache} from "@/interface/middlewares/cache.middlware.ts";
import {safeQueryParam} from "@/interface/utils/safeQueryParam.ts";

const router = Router();
router.post('/', async (req, res) => {
    await createUserController(req, res)
});
router.get('/:id', cache((req) => {
    const id = safeQueryParam(req.query.id);
    return `users:${id}`;
}, 120),  async (req, res) => {
    await getUserController(req, res);
});

export default router;