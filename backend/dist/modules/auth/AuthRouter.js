"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const AuthController_1 = __importDefault(require("./AuthController"));
const UploaderMiddleware_1 = __importDefault(require("../../middleware/UploaderMiddleware"));
const ValidatorMiddleware_1 = __importDefault(require("../../middleware/ValidatorMiddleware"));
const AuthDTO_1 = require("./AuthDTO");
const AuthMiddleware_1 = __importDefault(require("../../middleware/AuthMiddleware"));
const authCtrl = new AuthController_1.default();
const authRouter = (0, express_1.Router)();
authRouter.post("/register", (0, UploaderMiddleware_1.default)("/users").single("image"), (0, ValidatorMiddleware_1.default)(AuthDTO_1.registrationSchema), authCtrl.registerUser);
authRouter.post("/login", authCtrl.login);
authRouter.post("/logout", (0, AuthMiddleware_1.default)(), authCtrl.logout);
authRouter.get("/me", (0, AuthMiddleware_1.default)(), authCtrl.getLoggedInUserProfile);
authRouter.post("/refresh", authCtrl.refreshToken);
authRouter.post("/forgot-password", authCtrl.forgotPassword);
authRouter.post("/verify-otp", (0, ValidatorMiddleware_1.default)(AuthDTO_1.verifyOtpSchema), authCtrl.verifyOtp);
authRouter.post("/resend-otp", (0, ValidatorMiddleware_1.default)(AuthDTO_1.resendOtpSchema), authCtrl.resendOtp);
exports.default = authRouter;
//# sourceMappingURL=AuthRouter.js.map