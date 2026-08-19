"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const config_1 = require("../../config/config");
const UserModel_1 = __importDefault(require("../user/UserModel"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const crypto_1 = __importDefault(require("crypto"));
const helper_1 = require("../../utilities/helper");
const EmailServices_1 = __importDefault(require("../../services/EmailServices"));
class AuthController {
    constructor() {
        this.generateOtp = () => {
            return crypto_1.default.randomInt(100000, 999999).toString();
        };
        this.isOtpExpired = (expiry) => {
            return !expiry || expiry.getTime() < Date.now();
        };
        this.issueTokens = (userId) => {
            const accessToken = jsonwebtoken_1.default.sign({ sub: userId }, config_1.appConfig.jwtSecret, {
                expiresIn: "2h",
            });
            const refreshToken = jsonwebtoken_1.default.sign({ sub: userId }, config_1.appConfig.jwtSecretRefresh, {
                expiresIn: "1d",
            });
            return { accessToken, refreshToken };
        };
        this.registerUser = async (req, res, next) => {
            try {
                const body = req.body;
                // console.log(req.body);
                const existing = await UserModel_1.default.findOne({ email: body.email });
                if (existing)
                    throw { code: 409, message: "Email already registered" };
                body.password = bcryptjs_1.default.hashSync(body.password, 12);
                if (req.file) {
                    body.image = (0, helper_1.mapImageForDb)(req.file, 'users');
                }
                // const userObj = new UserModel(body); // unique -=>
                // await userObj.save();
                const otp = this.generateOtp();
                const userObj = new UserModel_1.default({
                    ...body,
                    otp: bcryptjs_1.default.hashSync(otp, 10),
                    otpExpiry: new Date(Date.now() + 10 * 60 * 1000),
                    isVerified: false,
                });
                await userObj.save();
                const emailSvc = new EmailServices_1.default();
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
            }
            catch (exception) {
                next(exception);
            }
        };
        this.login = async (req, res, next) => {
            try {
                const { username, password } = req.body;
                const userDetail = await UserModel_1.default.findOne({
                    $or: [{ username: username }, { email: username }],
                });
                if (!userDetail) {
                    throw { code: 422, message: "User not registerd yet" };
                }
                if (!bcryptjs_1.default.compareSync(password, userDetail.password)) {
                    throw { code: 422, message: "Credentials does not match" };
                }
                if (!userDetail.isVerified) {
                    throw {
                        code: 403,
                        message: "Account not verified. Please verify your email with the OTP.",
                    };
                }
                const { accessToken, refreshToken } = this.issueTokens(userDetail._id);
                res.json({
                    data: {
                        accessToken,
                        refreshToken,
                    },
                    message: "Login successful",
                    meta: null,
                });
            }
            catch (exception) {
                next(exception);
            }
        };
        this.verifyOtp = async (req, res, next) => {
            try {
                const { email, otp } = req.body;
                const userDetail = await UserModel_1.default.findOne({ email });
                if (!userDetail) {
                    throw { code: 404, message: "User not found" };
                }
                if (!userDetail.otp || !userDetail.otpExpiry) {
                    throw { code: 400, message: "No OTP was generated. Please resend the OTP." };
                }
                if (this.isOtpExpired(userDetail.otpExpiry)) {
                    throw { code: 400, message: "OTP has expired. Please resend a new OTP." };
                }
                if (!bcryptjs_1.default.compareSync(otp, userDetail.otp)) {
                    throw { code: 400, message: "Invalid OTP. Please try again." };
                }
                userDetail.isVerified = true;
                userDetail.otp = undefined;
                userDetail.otpExpiry = undefined;
                await userDetail.save();
                const { accessToken, refreshToken } = this.issueTokens(userDetail._id);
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
            }
            catch (exception) {
                next(exception);
            }
        };
        this.resendOtp = async (req, res, next) => {
            try {
                const { email } = req.body;
                const userDetail = await UserModel_1.default.findOne({ email });
                if (!userDetail) {
                    throw { code: 404, message: "User not found" };
                }
                const otp = this.generateOtp();
                userDetail.otp = bcryptjs_1.default.hashSync(otp, 10);
                userDetail.otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
                await userDetail.save();
                const emailSvc = new EmailServices_1.default();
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
            }
            catch (exception) {
                next(exception);
            }
        };
        this.logout = async (req, res, next) => {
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
                await UserModel_1.default.findByIdAndUpdate(user._id, {
                    $unset: {
                        refreshToken: 1,
                    },
                });
                res.json({
                    data: null,
                    message: "Logout successful",
                    meta: null,
                });
            }
            catch (exception) {
                next(exception);
            }
        };
        this.getLoggedInUserProfile = (req, res, next) => {
            res.json({
                data: req.loggedInUser,
                message: "User Detail successful",
                meta: null,
            });
        };
        this.refreshToken = async (req, res, next) => {
            try {
                const { refreshToken } = req.body;
                if (!refreshToken) {
                    throw { code: 401, message: "Refresh token required" };
                }
                const data = jsonwebtoken_1.default.verify(refreshToken, config_1.appConfig.jwtSecretRefresh);
                const userDetail = await UserModel_1.default.findById(data.sub);
                if (!userDetail) {
                    throw { code: 401, message: "User not found" };
                }
                const accessToken = jsonwebtoken_1.default.sign({ sub: userDetail._id }, config_1.appConfig.jwtSecret, { expiresIn: "2h" });
                const newRefreshToken = jsonwebtoken_1.default.sign({ sub: userDetail._id }, config_1.appConfig.jwtSecretRefresh, { expiresIn: "1d" });
                res.json({
                    data: {
                        accessToken,
                        refreshToken: newRefreshToken,
                    },
                    message: "Token refreshed successfully",
                    meta: null,
                });
            }
            catch (exception) {
                next(exception);
            }
        };
        this.forgotPassword = async (req, res, next) => {
            try {
                const { identifier } = req.body;
                if (!identifier) {
                    throw { code: 422, message: "Username or email is required" };
                }
                const userDetail = await UserModel_1.default.findOne({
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
            }
            catch (exception) {
                next(exception);
            }
        };
    }
}
exports.default = AuthController;
//# sourceMappingURL=AuthController.js.map