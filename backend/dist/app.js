"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const path_1 = __importDefault(require("path"));
const router_1 = __importDefault(require("./router"));
const ErrorHandling_1 = __importDefault(require("./middleware/ErrorHandling"));
require("./config/mongodb");
const cors_1 = __importDefault(require("cors"));
const express_rate_limit_1 = require("express-rate-limit");
const helmet_1 = __importDefault(require("helmet"));
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
// Throttle
const limits = (0, express_rate_limit_1.rateLimit)({
    windowMs: 5 * 60 * 1000,
    limit: 100,
    legacyHeaders: true
});
app.use(limits); // global limitx
// XSS
app.use((0, helmet_1.default)());
//body parser
app.use(express_1.default.json({
    limit: "1mb"
}));
app.use(express_1.default.urlencoded({
    limit: "1 mb"
}));
// Static files
app.use(express_1.default.static(path_1.default.join(process.cwd(), "public")));
app.use("/assets", express_1.default.static(path_1.default.join(process.cwd(), "public", "uploads")));
app.use(router_1.default);
app.use((req, res, next) => {
    next({
        code: 404, message: "Resource Not Found"
    });
});
app.use(ErrorHandling_1.default);
exports.default = app;
//# sourceMappingURL=app.js.map