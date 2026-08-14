import type { Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { appConfig } from "../config/config";
import UserModel from "../modules/user/UserModel";
import {
  IAuthRequest,
  type ImageType
} from "../types/IAuthtype";

export default function loginCheck() {
  return async (req: IAuthRequest, res: Response, next: NextFunction) => {
    try {
      let token = req.headers["authorization"];

      if (!token) {
        throw { code: 401, message: "Login requried" };
      }
      // "Bearer token".replace("Bearer ", "") => "token".trim() => "token"
      // "Bearer token".replace("Bearer", "") => " token".trim() => "token"
      token = token.replace("Bearer ", "").trim();

      // verify
      const data = jwt.verify(token, appConfig.jwtSecret as string);

      // verfiried
      const userDetail = await UserModel.findById(data.sub);
      if (!userDetail) {
        throw { message: "User not found", code: 401 };
      }
      req.loggedInUser = {
        role: userDetail.role,
        image: userDetail.image as unknown as ImageType,  
        username: userDetail.username as unknown as string,
        email: userDetail.email,
        firstName: userDetail.firstName,
        lastName: userDetail.lastName,
        _id: userDetail._id as unknown as string,
      };

      next();
    } catch (exception) {
      // customise
      if (exception instanceof jwt.JsonWebTokenError) {
        next({ code: 401, message: exception.message });
      } else {
        next(exception);
      }
    }
  };
}
