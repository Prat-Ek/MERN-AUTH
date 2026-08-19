"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = loginCheck;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const config_1 = require("../config/config");
const UserModel_1 = __importDefault(require("../modules/user/UserModel"));
function loginCheck() {
    return async (req, res, next) => {
        try {
            let token = req.headers["authorization"];
            if (!token) {
                throw { code: 401, message: "Login requried" };
            }
            // "Bearer token".replace("Bearer ", "") => "token".trim() => "token"
            // "Bearer token".replace("Bearer", "") => " token".trim() => "token"
            token = token.replace("Bearer ", "").trim();
            // verify
            const data = jsonwebtoken_1.default.verify(token, config_1.appConfig.jwtSecret);
            // verfiried
            const userDetail = await UserModel_1.default.findById(data.sub);
            if (!userDetail) {
                throw { message: "User not found", code: 401 };
            }
            req.loggedInUser = {
                role: userDetail.role,
                image: userDetail.image,
                username: userDetail.username,
                email: userDetail.email,
                firstName: userDetail.firstName,
                lastName: userDetail.lastName,
                _id: userDetail._id,
            };
            next();
        }
        catch (exception) {
            // customise
            if (exception instanceof jsonwebtoken_1.default.JsonWebTokenError) {
                next({ code: 401, message: exception.message });
            }
            else {
                next(exception);
            }
        }
    };
}
//# sourceMappingURL=AuthMiddleware.js.map