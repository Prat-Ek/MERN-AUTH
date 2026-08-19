import { Request, Response, NextFunction } from "express";
import bcryptjs from "bcryptjs";
import { appConfig } from "../../config/config";
import UserModel from "../user/UserModel";
import jwt from "jsonwebtoken"
import crypto from "crypto";
import { IAuthRequest } from "../../types/IAuthtype";
import { mapImageForDb } from "../../utilities/helper";
import EmailService from "../../services/EmailServices";
class AuthController {
  private generateOtp = (): string => {
    return crypto.randomInt(100000, 999999).toString();
  };

  private isOtpExpired = (expiry: Date | undefined): boolean => {
    return !expiry || expiry.getTime() < Date.now();
  };

  private issueTokens = (userId: string) => {
    const accessToken = jwt.sign(
      { sub: userId },
      appConfig.jwtSecret as string,
      {
        expiresIn: "2h",
      },
    );
    const refreshToken = jwt.sign(
      { sub: userId },
      appConfig.jwtSecretRefresh as string,
      {
        expiresIn: "1d",
      },
    );
    return { accessToken, refreshToken };
  };

  registerUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = req.body;
      // console.log(req.body);
       const existing = await UserModel.findOne({ email :body.email});
       if (existing) throw { code: 409, message: "Email already registered" };
      body.password = bcryptjs.hashSync(body.password, 12);

      if (req.file) {
        body.image = mapImageForDb(req.file,'users');
      }
      // const userObj = new UserModel(body); // unique -=>
      // await userObj.save();

  const otp = this.generateOtp();
  const userObj = new UserModel({
    ...body,
    otp: bcryptjs.hashSync(otp, 10),
    otpExpiry: new Date(Date.now() + 10 * 60 * 1000),
    isVerified: false,
  });
  await userObj.save();

       const emailSvc = new EmailService();
       await emailSvc.sendEmail({
         to: userObj.email,
         subject: "Verify your email - OTP Code",
         message: `Dear ${userObj.firstName} <br />
        <p>Your One Time Password (OTP) for verifying your account is:</p>
        <h2 style="letter-spacing: 6px; font-size: 32px; color: #4338ca;">${otp}</h2>
        <p>This code is valid for <strong>10 minutes</strong>. Do not share it with anyone.</p>
        <p style="color: #ff0000;">Your account has been registered successfully, but it will remain inactive until you verify your email address.</p> </br>
        Regards, </br>
        System Admin`,
       });

      res.json({
        data: {
          email: userObj.email,
          isVerified: userObj.isVerified,
        },
        message: "Register successful. An OTP has been sent to your email.",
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
      if (!bcryptjs.compareSync(password, userDetail.password)) {
        throw { code: 422, message: "Credentials does not match" };
      }

      if (!userDetail.isVerified) {
        throw {
          code: 403,
          message: "Account not verified. Please verify your email with the OTP.",
        };
      }

      const { accessToken, refreshToken } = this.issueTokens(
        userDetail._id as unknown as string,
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
  verifyOtp = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, otp } = req.body;

      const userDetail = await UserModel.findOne({ email });
      if (!userDetail) {
        throw { code: 404, message: "User not found" };
      }

      if (!userDetail.otp || !userDetail.otpExpiry) {
        throw { code: 400, message: "No OTP was generated. Please resend the OTP." };
      }

      if (this.isOtpExpired(userDetail.otpExpiry)) {
        throw { code: 400, message: "OTP has expired. Please resend a new OTP." };
      }

      if (!bcryptjs.compareSync(otp, userDetail.otp)) {
        throw { code: 400, message: "Invalid OTP. Please try again." };
      }

      userDetail.isVerified = true;
      userDetail.otp = undefined as unknown as string;
      userDetail.otpExpiry = undefined as unknown as Date;
      await userDetail.save();

      const { accessToken, refreshToken } = this.issueTokens(
        userDetail._id as unknown as string,
      );

      res.json({
        data: {
          email: userDetail.email,
          isVerified: userDetail.isVerified,
          accessToken,
          refreshToken,
        },
        message: "Email verified successfully",
        meta: null,
      });
    } catch (exception) {
      next(exception);
    }
  };
  resendOtp = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email } = req.body;

      const userDetail = await UserModel.findOne({ email });
      if (!userDetail) {
        throw { code: 404, message: "User not found" };
      }

      const otp = this.generateOtp();
      userDetail.otp = bcryptjs.hashSync(otp, 10);
      userDetail.otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
      await userDetail.save();

      const emailSvc = new EmailService();
      await emailSvc.sendEmail({
        to: userDetail.email,
        subject: "Your new OTP Code",
        message: `Dear ${userDetail.firstName} <br />
        <p>Here is your new One Time Password (OTP):</p>
        <h2 style="letter-spacing: 6px; font-size: 32px; color: #4338ca;">${otp}</h2>
        <p>This code is valid for <strong>10 minutes</strong>. Do not share it with anyone.</p>
        Regards, </br>
        System Admin`,
      });

      res.json({
        data: null,
        message: "A new OTP has been sent to your email.",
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
