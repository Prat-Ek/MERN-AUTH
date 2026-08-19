import mongoose from "mongoose";
import { ImageSchema } from "../../db/CommonSchema";

const UserSchema = new mongoose.Schema({
    firstName: {
        type: String,
        min: 2,
        max: 25,
        required:true,
    },
    lastName: {
        type: String,
        min: 2, 
        max: 25,
        required:true,
    },
    email: {
        type:String,
        required: true,
        unique: true
    },
    username: {
        type:String,
        min: 4,
        max: 25,
        requird:true,
    },
    password: {
        type: String,
        required:true,

    },
    image: ImageSchema,
    role: {
        type: String,
        enum: ["admin", "user"],
        default:"user"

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
    autoCreate:true
})

const UserModel = mongoose.model("User", UserSchema)
export default UserModel