import { ObjectId } from "mongodb";
import mongoose, { Schema, Document } from "mongoose";

export interface Product {
  name: string;
  color: string;
  number: number;
}

export interface Order {
  _id: ObjectId;
  status: "received" | "cleaned" | "pickedUp";
  price: number;
  productsList: Product[];
  customerId: string;
  shopId: ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

// Mongoose model definition

const ProductSchema: Schema = new Schema({
  name: { type: String, required: true },
  color: { type: String, required: true },
  number: { type: String, required: true },
});

const OrderSchema: Schema = new Schema({
  status: {
    type: String,
    enum: ["received", "cleaned", "pickedup"],
    required: true,
    default: "received",
  },
  productsList: { type: [ProductSchema], required: true },
  customerId: { type: Schema.Types.ObjectId, required: true, ref: "User" },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

export const OrderModel = mongoose.model<Order & Document>(
  "Order",
  OrderSchema,
);
