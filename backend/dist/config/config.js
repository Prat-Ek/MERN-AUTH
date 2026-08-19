"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.smtpConfig = exports.appConfig = exports.mongodbConfig = void 0;
const dotenv_1 = require("dotenv");
(0, dotenv_1.config)();
exports.mongodbConfig = {
    url: process.env.MONGODB_URL,
    name: process.env.MONGODB_NAME,
};
exports.appConfig = {
    assetsUrl: process.env.ASSETS_URL,
    jwtSecret: process.env.JWT_SECRET,
    jwtSecretRefresh: process.env.JWT_REFRESH_SECRET,
};
exports.smtpConfig = {
    service: process.env.SMTP_SERVICE,
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    user: process.env.SMTP_USER,
    password: process.env.SMTP_PASSWORD,
    from: process.env.SMTP_FROM_ADDRESS,
};
//# sourceMappingURL=config.js.map