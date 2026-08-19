import { config } from "dotenv";
config();
export const mongodbConfig = {
  url: process.env.MONGODB_URL,
  name: process.env.MONGODB_NAME,
};

export const appConfig = {
  assetsUrl: process.env.ASSETS_URL,
  jwtSecret: process.env.JWT_SECRET,
  jwtSecretRefresh: process.env.JWT_REFRESH_SECRET,
};

export const smtpConfig = {
  service: process.env.SMTP_SERVICE,
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  user: process.env.SMTP_USER,
  password: process.env.SMTP_PASSWORD,
  from: process.env.SMTP_FROM_ADDRESS,
};