"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resendOtpSchema = exports.verifyOtpSchema = exports.registrationSchema = exports.loginSchema = void 0;
const zod_1 = require("zod");
exports.loginSchema = zod_1.z.object({
    username: zod_1.z.string().min(1, "username is required").nonempty(),
    password: zod_1.z
        .string()
        .min(1, "Password is required")
        .min(8, "Password must be at least 8 characters"),
    rememberMe: zod_1.z.boolean().optional(),
});
exports.registrationSchema = zod_1.z
    .object({
    firstName: zod_1.z.string().nonempty("First Name is required").nonoptional(),
    lastName: zod_1.z.string().nonempty("Last Name is required").nonoptional(),
    email: zod_1.z.email().nonempty("Email is required").nonoptional(),
    username: zod_1.z
        .string()
        .min(5, "Username should have atleast 5 characters")
        .max(20, "Username should not exceed 20 characters")
        .nonempty("Username is required")
        .nonoptional(),
    password: zod_1.z
        .string()
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^a-zA-Z0-9]).{8,32}$/, "Password must follow strong password rule")
        .nonempty("Password is required")
        .nonoptional(),
    confirmPassword: zod_1.z
        .string()
        .nonempty("Confirm Password is required")
        .nonoptional(),
    role: zod_1.z
        .string()
        .nonempty("Role is required")
        .min(1, "Please select a role"),
    // .refine((value) => ["USER", "ADMIN"].includes(value), {
    //   message: "Please select a valid role",
    // }),
    image: zod_1.z.string().optional(),
})
    .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
});
exports.verifyOtpSchema = zod_1.z.object({
    email: zod_1.z.string().nonempty("Email is required").email(),
    otp: zod_1.z
        .string()
        .nonempty("OTP is required")
        .regex(/^\d{6}$/, "OTP must be a 6 digit code"),
});
exports.resendOtpSchema = zod_1.z.object({
    email: zod_1.z.string().nonempty("Email is required").email(),
});
//# sourceMappingURL=AuthDTO.js.map