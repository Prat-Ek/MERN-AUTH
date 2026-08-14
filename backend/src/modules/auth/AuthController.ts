import { Request, Response, NextFunction } from "express";
import bcryptjs from "bcryptjs";
import { appConfig } from "../../config/config";
import UserModel from "../user/UserModel";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken"
import { IAuthRequest } from "../../types/IAuthtype";
import { mapImageForDb } from "../../utilities/helper";
class AuthController {
  registerUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = req.body;
      // console.log(req.body);
      body.password = bcryptjs.hashSync(body.password, 12);

      if (req.file) {
        body.image = mapImageForDb(req.file,'users');
      }
      const userObj = new UserModel(body); // unique -=>
      await userObj.save();

      res.json({
        data: userObj,
        message: "Register successful",
        meta: null,
      });
    } catch (exception) {
      next(exception);
    }
  };
  login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { username, password } = req.body;

      const userDetail = await UserModel.findOne({
        $or: [{ username: username }, { email: username }],
      });
      if (!userDetail) {
        throw { code: 422, message: "User not registerd yet" };
      }
      if (!bcrypt.compareSync(password, userDetail.password)) {
        throw { code: 422, message: "Credentials does not match" };
      }

      const accessToken = jwt.sign(
        { sub: userDetail._id },
        appConfig.jwtSecret as string,
        {
          expiresIn: "2h",
        },
      );
      const refreshToken = jwt.sign(
        { sub: userDetail._id },
        appConfig.jwtSecretRefresh as string,
        {
          expiresIn: "1d",
        },
      );
      res.json({
        data: {
          accessToken,
          refreshToken,
        },
        message: "Login successful",
        meta: null,
      });
    } catch (exception) {
      next(exception);
    }
  };
  logout = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    try {
      const user = req.loggedInUser;

      if (!user) {
        throw {
          code: 401,
          message: "Unauthorized",
        };
      }

      // If you store refreshToken in the User document,
      // remove it during logout.
      await UserModel.findByIdAndUpdate(user._id, {
        $unset: {
          refreshToken: 1,
        },
      });

      res.json({
        data: null,
        message: "Logout successful",
        meta: null,
      });
    } catch (exception) {
      next(exception);
    }
  };
  getLoggedInUserProfile = (
    req: IAuthRequest,
    res: Response,
    next: NextFunction,
  ) => {
    res.json({
      data: req.loggedInUser,
      message: "User Detail successful",
      meta: null,
    });
  };
  refreshToken = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { refreshToken } = req.body;
      if (!refreshToken) {
        throw { code: 401, message: "Refresh token required" };
      }

      const data = jwt.verify(
        refreshToken,
        appConfig.jwtSecretRefresh as string,
      ) as jwt.JwtPayload;

      const userDetail = await UserModel.findById(data.sub);
      if (!userDetail) {
        throw { code: 401, message: "User not found" };
      }

      const accessToken = jwt.sign(
        { sub: userDetail._id },
        appConfig.jwtSecret as string,
        { expiresIn: "2h" },
      );
      const newRefreshToken = jwt.sign(
        { sub: userDetail._id },
        appConfig.jwtSecretRefresh as string,
        { expiresIn: "1d" },
      );

      res.json({
        data: {
          accessToken,
          refreshToken: newRefreshToken,
        },
        message: "Token refreshed successfully",
        meta: null,
      });
    } catch (exception) {
      next(exception);
    }
  };
  forgotPassword = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { identifier } = req.body;
      if (!identifier) {
        throw { code: 422, message: "Username or email is required" };
      }

      const userDetail = await UserModel.findOne({
        $or: [{ username: identifier }, { email: identifier }],
      });

      if (userDetail) {
        // No email service configured yet. Wire this up to an email
        // provider (e.g. nodemailer) to deliver an actual reset link.
        console.log(`Password reset requested for: ${userDetail.email}`);
      }

      res.json({
        data: null,
        message: "If that account exists, a reset link has been sent.",
        meta: null,
      });
    } catch (exception) {
      next(exception);
    }
  };
}

export default AuthController;
