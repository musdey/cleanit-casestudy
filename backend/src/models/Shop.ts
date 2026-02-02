import { Schema, model, Document } from "mongoose";
import { ObjectId } from "mongodb";

export interface Shop extends Document {
  _id: ObjectId;
  name: string;
  city: string;
  country: string;
  managers: ObjectId[];
}

const shopSchema = new Schema<Shop>(
  {
    name: {
      type: String,
      required: true,
    },
    city: {
      type: String,
      required: true,
    },
    country: {
      type: String,
      required: true,
    },
    managers: {
      type: [Schema.Types.ObjectId],
      default: [],
      ref: "User",
    },
  },
  {
    timestamps: true,
  },
);

export const ShopModel = model<Shop>("Shop", shopSchema);
