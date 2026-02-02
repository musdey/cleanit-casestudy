import { Router } from "express";
import orderRouter from "./order";
import shopsRouter from "./shops";
import userRouter from "./user";

const router = Router();

router.use(orderRouter);
router.use(shopsRouter);
router.use(userRouter);

export default router;
