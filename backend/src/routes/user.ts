import { Router } from "express";
import {
  getUsers,
  createUser,
  deleteUser,
  updateUser,
} from "../controller/userController";

const userRouter = Router();

userRouter.get("/users", getUsers);
userRouter.post("/user", createUser);
userRouter.delete("/user/:id", deleteUser);
userRouter.put("/users/:id", updateUser);

export default userRouter;
