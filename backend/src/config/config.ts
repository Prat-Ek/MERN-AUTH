import { config } from "dotenv"
config();
export const mongodbConfig = {
    url:process.env.MONGODB_URL,
    name:process.env.MONGODB_NAME
}

export const appConfig = {
  assetsUrl: process.env.ASSETS_URL,
  jwtSecret: process.env.JWT_SECRET,
  jwtSecretRefresh: process.env.JWT_REFRESH_SECRET,
};