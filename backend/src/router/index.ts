import { Router } from "express";
import authRouter from "../modules/auth/AuthRouter";

const router = Router()

router.use("/auth",authRouter)


export default router