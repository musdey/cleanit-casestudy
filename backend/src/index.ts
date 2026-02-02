// index.js
import express from "express";
import router from "./routes/router";
import cors from "cors";
import mongoose from "mongoose";

const app = express();

// connect DB
console.log("Connecting to database...");
const url = process.env.MONGODB_URI || "mongodb://localhost:27017/cleanit";
(async () => await mongoose.connect(url))().then(() => {
  console.log("Connected successfully to database");
});

// Configure middleware and routes
const port = "3000";

app.use(express.json());
app.use(cors());
app.use(express.urlencoded({ extended: true }));
app.use("/api", router);

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
