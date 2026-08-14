import { Router } from "express";
import AuthController from "./AuthController";
import Uploader from "../../middleware/UploaderMiddleware";
import bodyValidator from "../../middleware/ValidatorMiddleware";
import { registrationSchema } from "./AuthDTO";
import loginCheck from "../../middleware/AuthMiddleware";




const authCtrl = new AuthController();
const authRouter = Router()
authRouter.post(
  "/register",
  Uploader("/users").single("image"),
  bodyValidator(registrationSchema),
  authCtrl.registerUser,
);
authRouter.post("/login",authCtrl.login )
authRouter.post("/logout",loginCheck(),authCtrl.logout )
authRouter.get("/me",loginCheck(),authCtrl.getLoggedInUserProfile)
authRouter.post("/refresh",authCtrl.refreshToken )
authRouter.post("/forgot-password",authCtrl.forgotPassword )


export default authRouter