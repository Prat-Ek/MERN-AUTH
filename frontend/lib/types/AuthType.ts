
import z from "zod";
// Zod schema for login validation
export const loginSchema = z.object({
  username: z
    .string()
    .min(1, "username is required")
    .nonempty(),
  password: z
    .string()
    .min(1, "Password is required")
    .min(8, "Password must be at least 8 characters"),
  rememberMe: z.boolean().optional(),
});

export type CredentialType = z.infer<typeof loginSchema>;

// Zod schema for registration validation
export const registrationSchema = z
  .object({
    firstName: z.string().min(1, "First name is required"),
    lastName: z.string().min(1, "Last name is required"),
    username: z
      .string()
      .min(5, "Username must be at least 5 characters")
      .max(20, "Username must not exceed 20 characters"),
    email: z
      .string()
      .min(1, "Email is required")
      .email("Please enter a valid email address"),
    password: z
      .string()
      .min(1, "Password is required")
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^a-zA-Z0-9]).{8,32}$/,
        "Password must contain uppercase, lowercase, number and special character (8-32 chars)",
      ),
    confirmPassword: z.string().min(1, "Please confirm your password"),
    role: z
      .string()
      .min(1, "Please select a role")
      .refine((value) => ["user", "admin"].includes(value), {
        message: "Please select a valid role",
      }),
    image: z.string().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type RegistrationType = z.infer<typeof registrationSchema>;

export interface IUserDetail {
  id: number;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  role: string;
  image: {
    url: string;
  };
}
export interface IAuthContext {
  loggedInUser: undefined | IUserDetail;
  login(credentials: CredentialType): Promise<void | IUserDetail>;
  logout(): Promise<void>;
  getLoggedInUser(): Promise<void | IUserDetail>;
  verifyOtp(email: string, otp: string): Promise<void | IUserDetail>;
  resendOtp(email: string): Promise<void>;
}
