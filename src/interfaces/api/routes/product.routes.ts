import { Router } from "express";
import { updateProductController, createProductController } from "../controllers/product.controller.ts";

const router = Router();
router.put("/:productId", async (req, res) => {
  await updateProductController(req, res);
});

router.post("/create", async (req, res) => {
  await createProductController(req, res);
});


export default router;
