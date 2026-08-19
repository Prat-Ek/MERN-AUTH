import { z } from "zod";

export const loginSchema = z.object({
  username: z.string().min(1, "username is required").nonempty(),
  password: z
    .string()
    .min(1, "Password is required")
    .min(8, "Password must be at least 8 characters"),
  rememberMe: z.boolean().optional(),
});

export const registrationSchema = z
  .object({
    firstName: z.string().nonempty("First Name is required").nonoptional(),
    lastName: z.string().nonempty("Last Name is required").nonoptional(),
    email: z.email().nonempty("Email is required").nonoptional(),
    username: z
      .string()
      .min(5, "Username should have atleast 5 characters")
      .max(20, "Username should not exceed 20 characters")
      .nonempty("Username is required")
      .nonoptional(),
    password: z
      .string()
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^a-zA-Z0-9]).{8,32}$/,
        "Password must follow strong password rule",
      )
      .nonempty("Password is required")
      .nonoptional(),
    confirmPassword: z
      .string()
      .nonempty("Confirm Password is required")
      .nonoptional(),
    role: z
      .string()
      .nonempty("Role is required")
      .min(1, "Please select a role"),
      // .refine((value) => ["USER", "ADMIN"].includes(value), {
      //   message: "Please select a valid role",
      // }),

    image: z.string().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const verifyOtpSchema = z.object({
  email: z.string().nonempty("Email is required").email(),
  otp: z
    .string()
    .nonempty("OTP is required")
    .regex(/^\d{6}$/, "OTP must be a 6 digit code"),
});

export const resendOtpSchema = z.object({
  email: z.string().nonempty("Email is required").email(),
});
