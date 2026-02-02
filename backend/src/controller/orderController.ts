import { Request, Response } from "express";
import { Order, OrderModel } from "../models/Order";

export const notifyCustomer = async (orderId: string) => {
  try {
    const order = await OrderModel.findById(orderId).populate(
      "customerId",
      "firstName lastName email",
    );

    if (!order) {
      throw new Error("Order not found");
    }

    const customer = order.customerId as unknown as {
      firstName: string;
      lastName: string;
      email: string;
    };

    // Simulate sending email
    console.log(
      `Sending email to ${customer.email}: Dear ${customer.firstName} ${customer.lastName}, your order is ready for pickup.`,
    );
  } catch (error) {
    console.error("Failed to notify customer:", error);
  }
};

export const getOrders = async (req: Request, res: Response) => {
  if (req.query.old === "true") {
    return getFinishedOrders(req, res);
  }
  try {
    const orders = await OrderModel.find({
      status: { $ne: "pickedup" },
    }).populate("customerId", "firstName lastName email");
    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch orders" });
  }
};

export const getFinishedOrders = async (req: Request, res: Response) => {
  try {
    const orders = await OrderModel.find({ status: "pickedup" }).populate(
      "customerId",
      "firstName lastName email",
    );
    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch orders" });
  }
};

export const createOrder = async (req: Request, res: Response) => {
  try {
    const { userId, productsList } = req.body;

    // Validate input
    if (!userId || !productsList) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const newOrder = new OrderModel({
      productsList,
      customerId: userId,
    });

    const order = await newOrder.save();

    res.status(201).json(order);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Failed to create order" });
  }
};

export const updateOrder = async (req: Request, res: Response) => {
  try {
    const { id } = req.params as { id: string };
    const updates = req.body;

    console.log(updates);

    // Validate input
    if (!id) {
      return res.status(400).json({ error: "Order ID is required" });
    }

    // TODO: Update order in database
    const updatedOrder = await OrderModel.findByIdAndUpdate(id, updates, {
      new: true,
    });

    if (updates.status === "cleaned") {
      await notifyCustomer(id);
    }

    res.status(200).json(updatedOrder);
  } catch (error) {
    res.status(500).json({ error: "Failed to update order" });
  }
};
