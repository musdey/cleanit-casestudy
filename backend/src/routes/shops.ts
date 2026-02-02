import { Router } from "express";
import {
  createShop,
  updateShop,
  deleteShop,
} from "../controller/shopController";

const shopRouter = Router();

shopRouter.post("/shops", createShop);
shopRouter.put("/shops/:id", updateShop);
shopRouter.delete("/shops/:id", deleteShop);

export default shopRouter;
