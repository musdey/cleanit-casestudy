import { Schema, model, Document } from "mongoose";
import { ObjectId } from "mongodb";

export interface User extends Document {
  _id: ObjectId;
  firstName: string;
  lastName: string;
  email: string;
  activated: boolean;
  orders: ObjectId[];
  role: "user" | "manager" | "admin";
  managedShops: ObjectId[];
  createdAt?: Date;
  updatedAt?: Date;
}

const userSchema = new Schema<User>(
  {
    firstName: {
      type: String,
      required: true,
    },
    lastName: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    activated: {
      type: Boolean,
      default: false,
    },
    orders: [
      {
        type: Schema.Types.ObjectId,
        ref: "Order",
      },
    ],
    role: {
      type: String,
      enum: ["user", "manager", "admin"],
      default: "user",
    },
    managedShops: [
      {
        type: Schema.Types.ObjectId,
        ref: "Shop",
      },
    ],
  },
  { timestamps: true },
);

export const UserModel = model<User>("User", userSchema);
