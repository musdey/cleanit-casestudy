import { Router } from "express";
import {
  createOrder,
  updateOrder,
  getOrders,
} from "../controller/orderController";

const orderRouter = Router();

orderRouter.get("/orders", getOrders);
orderRouter.post("/orders", createOrder);
orderRouter.put("/orders/:id", updateOrder);

export default orderRouter;
