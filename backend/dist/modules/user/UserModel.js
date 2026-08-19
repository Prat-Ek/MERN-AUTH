"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const CommonSchema_1 = require("../../db/CommonSchema");
const UserSchema = new mongoose_1.default.Schema({
    firstName: {
        type: String,
        min: 2,
        max: 25,
        required: true,
    },
    lastName: {
        type: String,
        min: 2,
        max: 25,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    username: {
        type: String,
        min: 4,
        max: 25,
        requird: true,
    },
    password: {
        type: String,
        required: true,
    },
    image: CommonSchema_1.ImageSchema,
    role: {
        type: String,
        enum: ["admin", "user"],
        default: "user"
    },
    isVerified: {
        type: Boolean,
        default: false,
    },
    otp: {
        type: String,
    },
    otpExpiry: {
        type: Date,
    },
}, {
    timestamps: true,
    autoIndex: true,
    autoCreate: true
});
const UserModel = mongoose_1.default.model("User", UserSchema);
exports.default = UserModel;
//# sourceMappingURL=UserModel.js.map